# The hand-over pages for www.verbalchess.fun and www.chessvis.com

There is one published copy of the program: https://verbalchess.github.io/. The two
older addresses don't hold a copy. Each has a small page that sends people on, and
passes along the sign-in the old program kept in that browser, so their old data is
brought over by itself (Henry, December 28, 2026).

These files are not part of the build and are not published by GitHub. They are
uploaded by hand to the old server, once.

| File | Goes to | What it is |
| --- | --- | --- |
| `www.verbalchess.fun/index.html` | the top folder of www.verbalchess.fun | the hand-over page. It adds `?a=voice` |
| `www.chessvis.com/index.html` | the top folder of www.chessvis.com | the same, with `?a=chessvis` (touch mode) for someone who used ChessVis there or has come by that address before. A first-time visitor sees ChessVis's own page, `verbalchess.github.io/chessvis/` |
| `sw.js` | the top folder of both | takes the place of the old program's service worker and removes the copy of the old program kept in the browser |
| `htaccess.txt` | lines for `.htaccess`, both sites | makes browsers ask for the two files above each time |

## Why a page and not a redirect

- A browser keeps each address's saved data apart. The old sign-in is saved under the
  old address, where the program at verbalchess.github.io can't read it. This page can.
- A browser remembers a permanent redirect (301) and stops asking the server. A page
  can be changed or taken away at any time. **Don't use a 301 on either www address.**
- Only the program's page moves. Everything else on the server stays: the PHP, the
  privacy policy and terms, the recordings, the links in the old apps' emails.

## One address for voice, one for touch

All the web versions share one set of saved data in a browser, since they are all
verbalchess.github.io. Someone can still use www.verbalchess.fun when they want voice
and www.chessvis.com when they want silence (Henry, December 28):

- `?a=chessvis` turns voice off, and the device remembers it.
- `?a=voice` turns voice back on, **only if it was the chessvis link that turned it
  off.** Someone who turned voice off themselves, in Preferences or with Touch Only on
  the landing page, keeps it off whichever address they use.

## What a person sees

- **Someone who used the old program in this browser:** the old program starts from the
  browser's own copy, then within a few seconds the page loads again and goes to
  verbalchess.github.io. Their data is brought over and "Your data has moved" shows
  what came. From the next visit they go straight across.
- **A new visitor:** straight to verbalchess.github.io.
- **A link from one of the old apps' emails** (`?a=passwordreset...`): everything in the
  address is kept.

## Switching a site

Only two files change, so the way back is to put two files back.

1. On the server, in the site's top folder, keep the old two:
   copy `index.html` to `index.old.html` and `sw.js` to `sw.old.js`.
2. Add the lines in `htaccess.txt` to `.htaccess`.
3. Upload that site's `index.html` and `sw.js` over the old ones. **Delete nothing else.**
4. Check, in a browser that has used the old program there and is signed in, without
   clearing anything: it should end at verbalchess.github.io with "Your data has moved".
   Then in a private window: it should go straight there.
5. Watch the server's record of old data being fetched (`li_post_activity`, the queries
   are at the top of `chessvis_export_user_data.php`).

**To go back:** copy `index.old.html` over `index.html` and `sw.old.js` over `sw.js`.
The old program's other files were never removed, so it runs as before. People who
were sent on keep what they did at verbalchess.github.io, there.

Do www.verbalchess.fun first (the smaller of the two), then www.chessvis.com a day or
two later.

## If one person has trouble: beta.chessvis.com

Going back (above) brings the old program back for everyone. For one person, there is
beta.chessvis.com (Henry, December 29, 2026): it holds the same old ChessVis as
www.chessvis.com did, version 11.1.11.

- **What it is mainly for: legacy repertoires.** The move of old data brings the newer
  repertoires only (`opening_rep_info`). The older ones (`li_rep_info`, "legacy
  repertoires" in the old ChessVis) aren't sent by `chessvis_export_user_data.php`. They
  come across by hand: export them as a PGN file from the old ChessVis's legacy
  repertoires, then Import in the new program, which knows that file. After the switch
  the only place to do the export is beta.
- A browser treats beta and www as two places, so the replacement `sw.js` at www doesn't
  reach it and the old program keeps running there.
- **Someone with an account** signs in there with their email and password and sees
  their old data, which is on the server.
- **A guest** gets nothing there: a guest's only key is what the browser saved at www.
  For a guest the way back is the two files.
- It is for looking, not for carrying on. What a person does there after the switch is
  saved on the old server and doesn't follow them to the new program.
- **Leave beta alone during the switch.** None of these files go there.
- Don't keep the old page beside the new one under a name like `index_old.html` for
  this. It would be served, but the old program registers `/sw.js` as it starts, which
  is now the replacement, and that loads the page again each time (not tested; it is
  what the two files say). `index.old.html` is only there to be copied back.

Checked December 29, 2026: Henry signed in at beta from a private window, with his own
account, and it worked. Not checked: any other account.

**beta.verbalchess.fun** is the same thing for Verbal Chess: Classic, version 4.0.26.
Henry signed in there on December 30, 2026. Classic has no legacy repertoire screens, so
for those it is beta.chessvis.com, with the same email and password. Leave this one
alone during the switch too.

## What the program does with it

`src/composables/chessvisImport.js`: a sign-in that arrives in the address (`?c=&d=`,
kept by `App.vue` as `url_c` and `url_d`) is taken as the old sign-in, as it already
was inside the phone apps. The address line is cleared at once.

## Tested, and not

Tested December 28 in Chrome against Classic built from the tag
`archive/classic-4.1.68`: the old program used and signed in, the two files swapped,
the same browser back with nothing cleared. It reached the new address with the
sign-in on that visit, the old service worker and its stored copy were gone, a new
visitor went straight across, and an email link kept its parameters. What each page
adds to the address was checked for a new visitor, a second visit, an email link and an
old guest, and the two links were checked in the program in each order. The program was
tested receiving the sign-in, with a stand-in for the server.

Not tested: the real server, Safari and Firefox, a phone, the old ChessVis itself (its
code uses the same `sw.js` name and keeps the sign-in the same way), and the web
edition inside the old phone apps.
