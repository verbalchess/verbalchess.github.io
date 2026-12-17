// Learn With Coach: the room, without a server of our own (ChessVis does it
// with its websocket server, index.js). The coach's device is the room:
// each student's device connects straight to it (WebRTC, through PeerJS),
// and the coach's device passes every change on to everyone, the one who
// made it included, so all the devices see the changes in the same order.
//
// Finding each other: the coach's device takes a PeerJS id made from the
// coach's email and the room name (hashed, so the email isn't sent), on the
// free PeerJS Cloud server, which only introduces the devices; nothing of
// the room goes through it. A student's device asks for that id; until the
// coach is in the room it waits and tries again.
//
//   const room = joinRoom({ role : "coach" | "student", email, room, name,
//                           onMessage(msg, fromId), onStatus(status, detail),
//                           onPeer(event, peer) })   (coach: "join" | "leave")
//   room.send(msg)          student: to the coach; coach: to everyone
//   room.sendTo(id, msg)    coach: to one student
//   room.leave()
//
// Voice chat (voice : the microphone's stream, or null): the coach's device
// calls each student who has voice chat on too, so the coach hears every
// student and each student hears the coach, as ChessVis. onAudio(id, stream)
// gives a stream to play, onAudioGone(id) says it ended. The coach's relay
// servers (TURN, iceServers) go to each student before the call, so the
// voice gets through where a direct connection can't be made.
//
// Statuses: "connecting", "open" (coach in the room), "waiting" (student:
// no coach yet), "connected" (student: in the room), "lost" (student: the
// coach went; trying again), "taken" (coach: the room is open on another
// device), "error" (detail says what).

import { Peer } from 'peerjs'
import { storage } from '@/composables/profileStorage.js'

const PREFIX = "verbalchess-room-"
const RETRY_MS = 4000             // a student tries again this often
const PING_MS = 5000              // each side says it's there this often
const SILENT_MS = 16000           // and is taken as gone after this long without a word

async function sha256Hex(text) {
  const bytes = new TextEncoder().encode(text)
  const hash = await crypto.subtle.digest("SHA-256", bytes)
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("")
}

export async function roomPeerId(email, room) {
  return PREFIX + (await sha256Hex(email.trim().toLowerCase() + "\n" + room.trim().toLowerCase())).slice(0, 40)
}

// The PeerJS server and ICE servers: the PeerJS Cloud and Google's STUN unless
// localStorage "peerServer" names another server (JSON PeerJS options; tests
// use one on localhost). extraIce: TURN servers (the coach's, when there are).
function peerOptions(extraIce = []) {
  let options = {}
  try {
    const stored = storage.getItem("peerServer")
    if (stored) options = JSON.parse(stored)
  } catch (e) {}
  const iceServers = [{ urls : "stun:stun.l.google.com:19302" }, ...extraIce]
  return { ...options, config : { iceServers } }
}

export function newId() {
  return (crypto.randomUUID ? crypto.randomUUID() : String(Math.random()).slice(2) + Date.now()).replace(/-/g, "")
}

export function joinRoom({ role, email, room, name, uuid, iceServers = [], voice = null, onMessage, onStatus, onPeer = () => {},
                           onAudio = () => {}, onAudioGone = () => {} }) {
  let peer = null
  let left = false
  let timers = []
  const every = (fn, ms) => { const t = setInterval(fn, ms); timers.push(t); return t }
  const status = (s, detail) => { if (!left) onStatus(s, detail) }

  // ---- the coach: the room
  const students = new Map()          // peer id -> { conn, name, uuid, seen, call }

  function coachSide(id) {
    peer = new Peer(id, peerOptions(iceServers))
    peer.on("open", () => status("open"))
    peer.on("error", (err) => {
      if (err.type == "unavailable-id") status("taken")
      else if (err.type == "network" || err.type == "server-error" || err.type == "socket-error" || err.type == "socket-closed")
        status("error", "The connection service can't be reached.")
      else if (err.type != "peer-unavailable")
        status("error", err.message || err.type)
    })
    // the connection service dropped us (the room itself goes on): back on
    peer.on("disconnected", () => { if (!left) setTimeout(() => { if (!left && peer && !peer.destroyed) peer.reconnect() }, RETRY_MS) })
    peer.on("connection", (conn) => {
      conn.on("open", () => {
        const meta = conn.metadata || {}
        const info = { conn, name : meta.name || "?", uuid : meta.uuid || conn.peer, seen : Date.now(), call : null }
        students.set(conn.peer, info)
        // the relay servers first (the student's device uses them for the call)
        if (iceServers.length) safeSend(conn, { t : "ice", iceServers })
        onPeer("join", { id : conn.peer, name : info.name, uuid : info.uuid })
        if (voice && meta.voice)
          setTimeout(() => callStudent(conn.peer), 1000)
      })
      conn.on("data", (msg) => {
        const info = students.get(conn.peer)
        if (info) info.seen = Date.now()
        if (msg && msg.t == "ping") return
        onMessage(msg, conn.peer)
      })
      const gone = () => {
        const info = students.get(conn.peer)
        if (!info) return
        endCall(conn.peer, info)
        students.delete(conn.peer)
        onPeer("leave", { id : conn.peer, name : info.name, uuid : info.uuid })
      }
      conn.on("close", gone)
      conn.on("error", gone)
    })
    every(() => {
      const now = Date.now()
      for (const [id, info] of students) {
        if (now - info.seen > SILENT_MS) {
          try { info.conn.close() } catch (e) {}
          endCall(id, info)
          students.delete(id)
          onPeer("leave", { id, name : info.name, uuid : info.uuid })
        }
        else safeSend(info.conn, { t : "ping" })
      }
    }, PING_MS)
  }

  function callStudent(id) {
    const info = students.get(id)
    if (left || !info || !peer || info.call) return
    const call = peer.call(id, voice, { metadata : { voice : true } })
    if (!call) return
    info.call = call
    call.on("stream", (stream) => onAudio(id, stream))
    call.on("close", () => { if (info.call == call) { info.call = null; onAudioGone(id) } })
    call.on("error", () => { if (info.call == call) { info.call = null; onAudioGone(id) } })
  }

  function endCall(id, info) {
    if (!info.call) return
    try { info.call.close() } catch (e) {}
    info.call = null
    onAudioGone(id)
  }

  // ---- a student: a connection to the coach's device
  let toCoach = null
  let coachCall = null
  let coachSeen = 0
  let retry = null

  function studentSide(id) {
    peer = new Peer(undefined, peerOptions(iceServers))
    peer.on("open", () => connect(id))
    // the coach's call: answered with the microphone (voice chat on) or not at all
    peer.on("call", (call) => {
      if (!voice) { try { call.close() } catch (e) {} ; return }
      if (coachCall) try { coachCall.close() } catch (e) {}
      coachCall = call
      call.answer(voice)
      call.on("stream", (stream) => onAudio("coach", stream))
      call.on("close", () => { if (coachCall == call) { coachCall = null; onAudioGone("coach") } })
      call.on("error", () => { if (coachCall == call) { coachCall = null; onAudioGone("coach") } })
    })
    peer.on("error", (err) => {
      if (err.type == "peer-unavailable") { status("waiting"); later(() => connect(id)) }
      else if (err.type == "network" || err.type == "server-error" || err.type == "socket-error" || err.type == "socket-closed")
        status("error", "The connection service can't be reached.")
      else status("error", err.message || err.type)
    })
    peer.on("disconnected", () => { if (!left) setTimeout(() => { if (!left && peer && !peer.destroyed) peer.reconnect() }, RETRY_MS) })
    every(() => {
      if (!toCoach) return
      if (Date.now() - coachSeen > SILENT_MS) lost(id)
      else safeSend(toCoach, { t : "ping" })
    }, PING_MS)
  }

  function later(fn) {
    clearTimeout(retry)
    retry = setTimeout(() => { if (!left) fn() }, RETRY_MS)
  }

  function connect(id) {
    if (left || toCoach || !peer || peer.destroyed || peer.disconnected) {
      if (!left && !toCoach) later(() => connect(id))
      return
    }
    const conn = peer.connect(id, { reliable : true, metadata : { name, uuid, voice : !!voice } })
    let opened = false
    conn.on("open", () => {
      opened = true
      toCoach = conn
      coachSeen = Date.now()
      status("connected")
    })
    conn.on("data", (msg) => {
      coachSeen = Date.now()
      if (msg && msg.t == "ping") return
      // the coach's relay servers, for the coming call
      if (msg && msg.t == "ice") {
        if (peer && peer.options) peer.options.config = { ...(peer.options.config || {}), iceServers : [...peerOptions().config.iceServers, ...msg.iceServers] }
        return
      }
      onMessage(msg, id)
    })
    conn.on("close", () => { if (toCoach == conn) lost(id) })
    conn.on("error", () => { if (toCoach == conn) lost(id) })
    // no answer: the coach isn't there (PeerJS says peer-unavailable), or the
    // connection couldn't be made; either way, again in a while
    setTimeout(() => { if (!opened && !left) { try { conn.close() } catch (e) {} ; if (!toCoach) { status("waiting"); later(() => connect(id)) } } }, 12000)
  }

  function lost(id) {
    if (left) return
    try { toCoach && toCoach.close() } catch (e) {}
    toCoach = null
    if (coachCall) { try { coachCall.close() } catch (e) {} ; coachCall = null; onAudioGone("coach") }
    status("lost")
    later(() => connect(id))
  }

  function safeSend(conn, msg) {
    try { if (conn && conn.open) conn.send(msg) } catch (e) {}
  }

  status("connecting")
  roomPeerId(email, room).then((id) => {
    if (left) return
    if (role == "coach") coachSide(id)
    else studentSide(id)
  })

  return {
    send(msg) {
      if (role == "coach") for (const info of students.values()) safeSend(info.conn, msg)
      else safeSend(toCoach, msg)
    },
    sendTo(id, msg) {
      const info = students.get(id)
      if (info) safeSend(info.conn, msg)
    },
    students() {
      return [...students.values()].map((s) => ({ name : s.name, uuid : s.uuid }))
    },
    leave() {
      left = true
      timers.forEach(clearInterval)
      clearTimeout(retry)
      try { if (toCoach) toCoach.close() } catch (e) {}
      try { if (coachCall) coachCall.close() } catch (e) {}
      for (const info of students.values()) { try { if (info.call) info.call.close() } catch (e) {} ; try { info.conn.close() } catch (e) {} }
      students.clear()
      try { if (peer) peer.destroy() } catch (e) {}
      peer = null
    }
  }
}
