// The lessons of Fun Screen: each is a story page, then a few rounds. (KidsLesson.vue plays them.)
// How they're written (Henry, Dec 24: fun, not grown-up text with smaller words): the pieces are the
// characters, one joke or sound at a time, two or three short sentences and then the child moves. We
// laugh at the pieces, never at the child. A bubble holds about 60 letters.
//
// A round: at (where the piece stands), goals (squares to get to; one with a black piece on it is a
// snack, the others have a star), friends and foes { square : piece }, say, yes, cheer.
//   board: how the piece looks on the usual board, said under the story.
//   slow: a pawn's first step is only one square. flee: any safe square will do. as: another piece
//   for this round. shout: a word as the round starts.

const PAWNS = { a2 : "p", b2 : "p", c2 : "p", d2 : "p", e2 : "p", f2 : "p", g2 : "p", h2 : "p" }

export const LESSONS = {
  penny : { title : "Little Penny", name : "Penny", piece : "p", figure : "penny", go : "Go, Penny!",
    tale : "This is Penny the pawn. Pawns are the smallest pieces on the board.\nBut Penny has a BIG dream. She wants to be a queen!",
    board : "On the board, Penny takes off her bow. She looks like this!",
    rounds : [
      { at : "e2", goals : ["e3"], slow : true, say : "Help Penny take her first step!", yes : "She did it! One tiny step." },
      { at : "e2", goals : ["e4"], say : "On her first move, she can zoom TWO!", yes : "Zoom, zoom! Look at her go!" },
      { at : "e4", goals : ["d5"], foes : { d5 : "p", e5 : "p" }, say : "Somebody's in the way! But look on the slant. A snack!", yes : "Yum! Pawns munch on the slant." },
      { at : "c2", goals : ["d5"], foes : { c5 : "p", d5 : "p" }, say : "Your turn! Get Penny to a snack.", yes : "Go, Penny! One day she will be a queen!" }] },

  rook : { title : "Rumble the Rook", name : "Rumble", piece : "r", figure : "rook", go : "Beep beep!",
    tale : "BEEP BEEP! Here comes Rumble the rook. He's a truck!\nTrucks go straight, as far as they like. But no turning on the way!",
    board : "On the board, Rumble hides his wheels. He looks like this!",
    no : { way : "Trucks only drive straight!", blocked : "SCREECH! Trucks can't jump over friends.", shout : "SCREECH!" },
    rounds : [
      { at : "d2", goals : ["d7"], say : "Straight up the road. Vroom!", yes : "Beep beep! What a drive!", cheer : "VROOM!" },
      { at : "b2", goals : ["f6"], say : "This star is around a corner. Drive two times!", yes : "First one road, then the other!", cheer : "VROOM!" },
      { at : "d1", goals : ["d6"], friends : { d3 : "p" }, say : "Somebody parked in the road! Drive around.", yes : "Nice driving! Not one scratch.", cheer : "VROOM!" },
      { at : "c2", goals : ["g6"], foes : { g6 : "p" }, say : "Lunch time! Go get that pawn.", yes : "Yum! Trucks munch what they bump into." }] },

  bishop : { title : "Slink the Bishop", name : "Slink", piece : "b", figure : "bishop", go : "Shhh... go!",
    tale : "Shhh! This is Slink the bishop. He's very sneaky.\nHe never walks straight. He only sneaks on the slant. Nobody sees him coming!",
    board : "On the board, Slink wears a disguise. He looks like this!",
    no : { way : "Shhh! Slink only sneaks on the slant.", blocked : "Oops! Slink can't sneak past a friend.", shout : "OOPS!" },
    rounds : [
      { at : "c1", goals : ["g5"], say : "Sneak on the slant. Shhh!", yes : "Nobody saw a thing!", cheer : "SNEAK!" },
      { at : "c1", goals : ["c5"], say : "The star is straight ahead. But Slink can't go straight!", yes : "Two sneaks! And he never left the dark squares.", cheer : "SNEAK!" },
      { at : "c1", goals : ["h6"], friends : { d2 : "p" }, say : "Psst! A friend is in the way. Sneak around.", yes : "So sneaky! His friend never woke up.", cheer : "SNEAK!" },
      { at : "f1", goals : ["a6"], foes : { a6 : "p" }, say : "That pawn is far away. He feels very safe...", yes : "Surprise! He never looked on the slant." }] },

  queen : { title : "The Queen", name : "The queen", piece : "q", figure : "queen", go : "Make way!",
    tale : "Make way! Here comes the queen.\nShe drives straight like a truck. She sneaks on the slant. She can do almost anything. And she KNOWS it!",
    board : "On the board, she looks like this. \"Perfect,\" said the queen.",
    no : { way : "Hmph! Queens don't jump like knights.", blocked : "Hmph! Somebody is in the queen's way.", shout : "HMPH!", munch : "MINE!" },
    rounds : [
      { at : "d1", goals : ["d8"], say : "Straight, like a truck. Easy!", yes : "\"Of course,\" said the queen.", cheer : "EASY!" },
      { at : "d1", goals : ["h5"], say : "On the slant, like a sneak. Easy!", yes : "\"Too easy,\" said the queen.", cheer : "EASY!" },
      { at : "d4", goals : ["e6"], say : "So close! But it takes her two moves.", yes : "\"I meant to do that,\" said the queen." },
      { at : "d1", goals : ["a4", "d7", "g7"], foes : { a4 : "p", d7 : "p", g7 : "p" }, say : "Three snacks! The queen wants them ALL.", yes : "\"Burp,\" said the queen. \"Excuse me.\"" }] },

  king : { title : "The Scaredy King", name : "The king", piece : "k", figure : "king", go : "Be brave!",
    tale : "Eek! This is the king. He's the most important piece!\nBut he's a scaredy-cat. He only takes tiny steps. And he never steps into danger.",
    board : "On the board, he looks like this. You can't see him shaking!",
    no : { way : "Tiny steps only! He has short legs.", blocked : "EEK! Not there! The truck will get him!", shout : "EEK!" },
    rounds : [
      { at : "e1", goals : ["e3"], say : "Tiny steps. Tip... toe...", yes : "Phew! That was far. For him.", cheer : "PHEW!" },
      { at : "e2", goals : ["f5"], foes : { d8 : "r" }, say : "A truck! It watches the red squares. Stay off them!", yes : "He made it! His knees are still shaking.", cheer : "PHEW!" },
      { at : "e4", goals : [], flee : true, foes : { e8 : "r" }, shout : "EEK!", say : "The truck sees him! Quick, save the king!", yes : "Safe! You saved the king!", cheer : "PHEW!" },
      { at : "d4", goals : ["e5"], foes : { e5 : "r" }, say : "That truck drove too close. Nobody is guarding it...", yes : "The scaredy-cat ate a TRUCK!" }] },

  knight : { title : "The Knight", name : "Hop", piece : "n", figure : "hop",
    no : { way : "Two, then one. Tap a dot!", blocked : "A friend is there. Tap a dot!", shout : "" },
    rounds : [
      { at : "d4", goals : ["e6"], say : "On the board, Hop is a horse! Two, then one.", yes : "Yes! You got it!", cheer : "BOING!" },
      { at : "b1", goals : ["c3"], friends : { a1 : "r", c1 : "b", d1 : "q", e1 : "k", f1 : "b", h1 : "r", ...PAWNS }, say : "Friends in the way? Hop jumps over them!", yes : "BOING! Right over their heads!", cheer : "BOING!" },
      { at : "c3", goals : ["f4"], say : "This star is two jumps away.", yes : "Two big jumps! Good legs, Hop!", cheer : "BOING!" },
      { at : "g1", goals : ["f3"], friends : { a1 : "r", b1 : "n", c1 : "b", d1 : "q", e1 : "k", f1 : "b", h1 : "r", ...PAWNS }, say : "Real games start like this. Jump to the star!", yes : "You know the knight!", cheer : "BOING!" }] },

  crown : { title : "Queen Penny", name : "Penny", piece : "p", figure : "penny", go : "Go, Penny!",
    tale : "Penny the pawn walked all the way across. Her feet hurt. Her bow is crooked.\nBut look! Just ONE more step...",
    rounds : [
      { at : "e7", goals : ["e8"], say : "One more step, Penny!", yes : "The smallest one is a QUEEN!" },
      { at : "e8", goals : ["a4", "h4", "e2"], as : "queenPenny", say : "Now she can zoom anywhere! Get all the stars.", yes : "Long live Queen Penny!", cheer : "TA-DA!" }] }
}

export const WORDS = { p : "pawn", r : "rook", b : "bishop", q : "queen", k : "king", n : "knight" }
