// Fun Text: the program's words for kids of 6 to 9, in English. They work like a language: the usual
// sentence, then what a kid reads instead (translation.js). What isn't here stays as it is. X and Y
// stand for a square, a number or a piece, as in the usual sentence.
//
// How they're written (Henry, Dec 24): fun, not grown-up text with smaller words. The pieces are the
// characters: Rumble the rook is a truck, Slink the bishop sneaks on the slant, the queen knows how
// good she is, the king is a scaredy-cat, Penny is the pawn who wants to be a queen. One joke or sound
// at a time. We laugh at the pieces, never at the kid.
let on = false
export const setKidsWords = (yes) => { on = yes }
export const kidsWordsOn = () => on
export const kidsWords = (text) => (on && KIDS[text]) || text

const KIDS = {
  // ---- First Steps: answers
  "Yes!" : "Woo-hoo! Yes!",
  "Yes! That's X." : "Woo-hoo! That's X!",
  "No, it isn't X. Try again." : "Nope, X lives somewhere else. Try again!",
  "That's X. Try again." : "Oops! That's X. Try again!",
  "Not quite. Try again." : "Ooh, so close! Try again.",
  "That move is written X. Try again." : "That move is X. Nice move, wrong one! Try again.",
  "It can't go to X." : "BONK! It can't go to X.",
  "X is attacked. The king can't go there." : "EEK! Not X! Somebody will get him there!",
  "It can go farther that way." : "Keep going, keep going! It can go farther.",
  "X of Y found" : "You found X of Y!",
  "That's all of them." : "Ta-da! You found them all!",
  "Yes, he's safe there." : "Phew! He's safe. His knees are still shaking.",
  "Moves: X. That's the fewest possible." : "Moves: X. WOW! Nobody can do it faster!",
  "Moves: X. It can be done in Y." : "Moves: X. You did it! Psst... can you do it in Y?",
  "A pawn can't go back, so now it can't be done. Try again." : "Uh-oh! Penny never goes back. Let's start this one again.",
  "You got X of Y right the first time." : "You got X of Y on the very first try!",
  "Its file is X." : "Psst! Its letter is X.",
  "Now the other way around." : "Now let's flip it!",

  // ---- Find the Square
  "Files go up and down the board. Each one has a letter, from a to h." : "These are the up-and-down streets. They're called files. Each one has a letter, from a to h.",
  "Tap any square on the X file." : "Tap any square on X street!",
  "Ranks go across the board. Each one has a number, from 1 to 8." : "These streets go side to side. They're called ranks. Each one has a number, from 1 to 8.",
  "Tap any square on rank X." : "Tap any square in row X!",
  "Every square has a name. Say the letter first, then the number." : "Every square has an address, just like your house! First the letter, then the number.",
  "Tap X." : "Who lives at X? Go knock!",
  "What is the name of the blue square?" : "The blue square forgot its name! What is it?",
  "Done. You can now find any square by its name." : "You did it! You could deliver the mail on this board.",

  // ---- the pieces
  "A rook moves in a straight line: up, down, left or right, any distance." : "BEEP BEEP! This is Rumble the rook. He's a truck! Trucks drive straight, as far as they like.",
  "Tap the farthest square the rook can go to, in each direction." : "How far can Rumble drive? Tap the END of every road.",
  "Your own pawn blocks the rook. But it can take the black pawn." : "SCREECH! Rumble can't drive over his friend. But he can munch the black pawn!",
  "Bring the rook to the star." : "Drive Rumble to the star. Vroom!",
  "Take all the black pawns with your rook. They don't move." : "Lunch time! Munch all the black pawns. They won't run away.",
  "Done. That's how the rook moves and takes." : "Beep beep! You can drive a rook!",

  "A bishop moves diagonally, any distance. It always stays on squares of the same color." : "Shhh! This is Slink the bishop. He only sneaks on the slant. And he never, ever changes color!",
  "Tap the farthest square the bishop can go to, in each direction." : "How far can Slink sneak? Tap the END of every slant.",
  "Your own pawn blocks the bishop. But it can take the black pawn." : "Oops! Slink can't sneak past his friend. But he can munch the black pawn!",
  "Bring the bishop to the star." : "Sneak Slink to the star. Shhh!",
  "Take all the black pawns with your bishop. They don't move." : "Munch all the black pawns. They'll never see him coming!",
  "Done. That's how the bishop moves and takes." : "So sneaky! You know the bishop.",

  "The queen moves like a rook and a bishop together: in a straight line or diagonally, any distance." : "Make way for the queen! She drives straight like a truck. She sneaks on the slant. And she KNOWS she's good.",
  "Tap the farthest square the queen can go to, in each direction." : "How far can the queen go? Everywhere! Tap the END of every way.",
  "Your own pawn blocks the queen. But she can take the black pawn." : "Hmph! Her own pawn is in the way. But she can munch the black one!",
  "Bring the queen to the star." : "The queen wants that star. Get it for her!",
  "Take all the black pawns with your queen. They don't move." : "The queen is hungry. She wants them ALL!",
  "Done. That's how the queen moves and takes." : "\"Of course,\" said the queen. You know her now!",

  "The king moves one square in any direction." : "Eek! This is the king. He's a scaredy-cat. He only takes one tiny step.",
  "Tap every square the king can go to." : "Where can he tiptoe? Tap every square.",
  "The king can't go to a square that a black piece attacks." : "EEK! A black piece is watching! The king never steps where it can get him.",
  "Bring the king to the star." : "Tip... toe... Get the king to the star.",
  "When a piece attacks the king, that's check. He has to get out of it at once." : "Somebody can get the king! That's called CHECK. He has to run right now!",
  "Your king is in check. Move him to a safe square." : "CHECK! Quick, save the king!",
  "Done. That's how the king moves, and how he gets out of check." : "Phew! You saved the king. He says thank you. Very quietly.",

  "A knight moves two squares in a straight line, then one to the side." : "BOING! The knight jumps like a frog. Two squares, then one to the side.",
  "Tap every square the knight can go to." : "Where can he jump? Tap every spot!",
  "The knight is the only piece that can jump over others. These pawns don't stop it." : "Look at that crowd! No problem. The knight jumps right over their heads!",
  "Bring the knight to the star." : "Jump to the star. Boing!",
  "Take all the black pawns with your knight. They don't move." : "Jump on every black pawn. Boing, munch, boing, munch!",
  "Done. That's how the knight moves and takes." : "BOING! You know the knight, the best jumper on the board.",

  "Tap every square the pawn can go to." : "Where can Penny go? Tap every spot.",
  "A pawn moves one square forward. It never moves back." : "This is Penny the pawn. She takes one little step forward. She never, ever goes back.",
  "From the square where it starts, a pawn may also move two squares." : "On her very first move, Penny can zoom TWO!",
  "A pawn takes diagonally, one square forward." : "Snack time! Penny munches on the slant.",
  "A pawn can't take what is straight in front of it. That pawn blocks it." : "BONK! Somebody is right in front of Penny. She can't push him. But look on the slant...",
  "Bring the pawn to the star." : "Get Penny to the star!",
  "A pawn that reaches the far side becomes another piece, nearly always a queen." : "Penny has a BIG dream. If she gets all the way across, she becomes a QUEEN!",
  "Take all the black pawns with your pawn. They don't move." : "Penny is hungry! Munch all the black pawns.",
  "Done. That's how the pawn moves and takes, and becomes a queen." : "Long live Queen Penny! You know the pawn.",

  // ---- Piece Values
  "The numbers count in pawns: a rook is worth about five pawns. They help you decide whether a trade is good." : "Think of trading snacks! A rook costs five pawns. The numbers tell you if it's a good trade.",
  "A bishop and a knight are 3 + 3 = 6. A rook and a pawn are 5 + 1 = 6. So this is an even trade: on paper, neither side wins anything. But equal numbers don't mean that the pieces do the same job." : "A bishop and a knight make 6. A rook and a pawn make 6, too. So it's a fair swap! But a truck and a sneak don't do the same job.",
  "Early in a game, the bishop and the knight are often better: two pieces can attack the same thing together, and the rook has no open lines yet. Later, when many pieces are gone, the rook gets stronger. So use the numbers first, and then look at the board." : "When the game starts, the board is full. Trucks get stuck in traffic! Later the roads are empty. VROOM! So look at the numbers, and then look at the board.",
  "Which piece is worth more?" : "Who costs more?",
  "The king has no number, because he can never be traded." : "The king has no number. Nobody is allowed to trade him! He likes that rule.",
  "To judge a trade, add up the numbers on each side." : "Is it a good swap? Add up both sides!",
  "You give: X. You get: Y. Is it a good trade?" : "You give: X. You get: Y. Good swap?",
  "You give X and get Y." : "You give X and you get Y. Smart!",
  "Both are worth 3. But which one is stronger on this board?" : "They both cost 3. But who is stronger HERE?",
  "The board is crowded. The pawns block the bishop, but the knight jumps over them." : "What a traffic jam! Slink is stuck. But the knight jumps right over. Boing!",
  "The board is open. The bishop can go all the way across it, and the knight only a short way." : "So much room! Slink zooms all the way across. The knight goes hop... hop... hop...",
  "Done. The numbers are a guide, not a rule: a piece that does a lot is worth more." : "You're a super swapper! Remember: a piece that helps a lot is worth more.",

  // ---- Set Up the Board
  "Turn the board so that each player has a light square in the corner on the right." : "First, the board! The corner by your right hand has to be a light one.",
  "You are White, at the bottom. Tap the light corner square on your right." : "You're White, at the bottom. Tap the light corner on your right!",
  "The rooks stand in the corners. Tap both squares." : "Beep beep! The trucks park in the corners. Tap both.",
  "The knights stand next to the rooks. Tap both squares." : "The knights hop in next to the trucks. Tap both.",
  "The bishops stand next to the knights. Tap both squares." : "Shhh! The bishops sneak in next to the knights. Tap both.",
  "The queen starts on her own color: the white queen on a light square." : "The queen always matches her dress! White queen, light square.",
  "Tap the square where the white queen starts." : "Where does the white queen stand?",
  "One square is left in this row." : "One spot is left. Guess who!",
  "Tap the square where the white king starts." : "The king stands close to the queen. He feels safer there. Tap his spot!",
  "The pawns fill the next row. Black's pieces stand straight across from yours, so queen faces queen." : "Penny and her friends line up in front. And look! The queens stare at each other across the board.",
  "Tap the square where the black queen starts." : "Where does the black queen stand?",
  "Tap the square where the black king starts." : "And where does the black king hide?",
  "That's the starting position. White always moves first." : "Everybody is ready! White always goes first.",

  // ---- Move Notation
  "Books and apps write down every move. The system is called algebraic notation. Each piece has a letter: K king, Q queen, R rook, B bishop, N knight. The knight is N because the king already has the K." : "Chess has a secret code! Every piece has a letter. K king, Q queen, R rook, B bishop. The knight wanted K, but the king took it. So the knight got N.",
  "When a piece moves, you write its letter and then the square it goes to: first the file, then the rank. Bc4 means: the bishop moves to c4." : "First comes the letter. Then the address! Bc4 means: the bishop goes to c4.",
  "When it takes something, an x goes between the piece and the square. Bxc4 means: the bishop takes the piece on c4." : "The x means MUNCH! Bxc4: the bishop munches somebody on c4.",
  "A pawn has no letter. You write only the square. e4 means: the pawn moves to e4." : "Pawns are so small, they don't get a letter. e4 just means: a pawn goes to e4.",
  "When a pawn takes, you write the file it comes from, then x and the square. exd5 means: the pawn on the e file takes the piece on d5." : "Pawns can munch, too! exd5: the pawn on e street munches on d5.",
  "Here both knights can go to d2, so Nd2 isn't clear. Add the file the knight comes from: Nbd2 or Nfd2. If both are on the same file, add the rank instead, as in N1d2 or N3d2." : "Uh-oh! Both knights can jump to d2. Which one? Say where he comes from: Nbd2 or Nfd2. If they live on the same street, use the number: N1d2.",
  "Make this move: X" : "Crack the code! Make this move: X",
  "How is this move written?" : "Look at the arrow. What's the code?",
  "Castling is written with the letter O: two for the short side, three for the long side. Move the king two squares." : "O-O is a trick called castling. The king and the truck move together! Slide the king two squares.",
  "Two knights can go to d2. Look at the letter after N." : "Two knights can jump there. Look at the little letter after N!",
  "A plus sign means check, and # means checkmate." : "+ means check. # means CHECKMATE!",
  "=Q means that the pawn becomes a queen." : "=Q means: ta-da! The pawn is a queen.",
  "Done. You can now read chess moves in books, lessons and apps." : "You cracked the code! Now you can read chess.",

  // ---- How Games End
  "You win by checkmate. You also win when the other player gives up, or when he runs out of time." : "CHECKMATE means the king is caught. You win! You also win if the other player gives up, or if his clock runs out.",
  "A game can also be a draw: nobody wins. That happens by stalemate, when neither side has enough pieces left for a checkmate, when the same position comes up three times, after 50 moves each without a capture or a pawn move, or when both players agree." : "Sometimes nobody wins. That's a draw, like a tie! It happens when somebody is stuck, when too few pieces are left, when you do the same thing three times, or when you both say: okay, let's stop.",
  "It's White's turn." : "It's White's turn.",
  "How does this game end?" : "So... what happened here?",
  "Black is not in check, but he has no move. That's stalemate, a draw." : "Nobody is chasing the king. But he can't move at all! He's stuck. That's stalemate, a tie.",
  "A king and a bishop can never give checkmate alone. It's a draw." : "One king and one sneak can't catch anybody. It's a tie!",
  "It's only check. The king can go to h7." : "It's only check! The king can run to h7. Tip, toe, tip, toe.",
  "It's checkmate: he's in check, and there is no way out." : "CHECKMATE! The king is caught. There's nowhere to run!",
  "Done. When you're behind, remember the draws: they can save half a point." : "You did it! And if you're losing, try to get a tie. Sneaky!",

  // ---- The Pawn Game, and Your First Game
  "Only kings and pawns. The first player to get a pawn to the other side wins. You are White." : "It's a race! Get one of your pawns all the way across before he does. You are White.",
  "A whole game, with all the pieces. You are White, and checkmate wins. You can take moves back." : "Everybody plays! You are White. Catch the black king and you win. Oops? You can take a move back.",
  "How strong should he be?" : "Who do you want to play?",
  "Before every move, look for loose pawns: his and yours. A pawn is loose when nothing guards it." : "Look for snacks! A pawn with nobody guarding it is a free snack. Munch his. Guard yours!",
  "Before every move, ask: what does he attack, and what is loose? A piece is loose when nothing guards it." : "Before you move, look around! What does he want to munch? Who has nobody guarding him?",
  "Your king is in check. You have to get out of it." : "CHECK! Quick, save your king!",
  "Your move: White" : "Your turn!",
  "Black is thinking" : "Hmm... he's thinking",
  "The piece on X was loose, and you saw it." : "MUNCH! Nobody was guarding X, and you saw it!",
  "The pawn on X was loose, and you saw it." : "MUNCH! Nobody was guarding X, and you saw it!",
  "He took on X. Your piece there was loose: nothing guarded it." : "Hey! He munched your piece on X. Nobody was guarding it.",
  "He took your pawn on X. It was loose: nothing guarded it." : "Hey! He munched your pawn on X. Nobody was guarding it.",
  "Your pawn got across. You win!" : "TA-DA! Your pawn is a queen. YOU WIN!",
  "His pawn got across. Black wins this one." : "Whoosh! His pawn got there first. Race again?",
  "Checkmate. You win!" : "CHECKMATE! You caught the king. YOU WIN!",
  "Checkmate. Black wins this one." : "Checkmate! He got you this time. Play again?",
  "Next time, try Medium." : "He says he was asleep! Next time, try Medium.",
  "Next time, try Hard." : "Wow! He's getting nervous. Next time, try Hard.",
  "That was the hardest level. You're ready for real games." : "You beat him on HARD! You're ready for real games.",
  "Look back: was there a loose pawn that you missed, or one of yours that he took?" : "Peek back. Did somebody leave a free snack out?",
  "Look back: was there a loose piece that you missed, or one of yours that he took?" : "Peek back. Did somebody leave a free snack out?",
  "Stalemate: he has no move, but he isn't in check. It's a draw." : "He's stuck! He can't move at all. That's stalemate, a tie.",
  "Stalemate: you have no move, but you aren't in check. It's a draw." : "You're stuck! You can't move at all. That's stalemate, a tie.",
  "It's a draw. Nobody can win any more." : "It's a tie! Nobody can win now.",
  "The same position came up three times. It's a draw." : "Didn't we see this before? Three times! It's a tie.",
  "Fifty moves each without a capture or a pawn move. It's a draw." : "Fifty moves and nobody munched anything! It's a tie.",

  // ---- the lessons of the books (LessonsView; the First Openings themselves: lessons/kids)
  "Not that one. Try again." : "Oops, not that one. Try again!",
  "There is a better move. Try again." : "Ooh, there's an even better one! Try again.",
  "That can be played too." : "Good one! That works, too.",
  "That works too." : "Good one! That works, too.",
  "That gives too much away." : "Careful! He gets a big snack.",
  "That's stalemate: a draw." : "Oops! He's stuck. That's a tie.",
  "Now it's only a draw." : "Oops! Now it's only a tie.",
  "Let's follow the book's move" : "Let's do the book's move",
  "Play it on, against the computer." : "Now keep playing! The computer moves for him.",
  "Two of them can go there. Say the file too." : "Uh-oh! Two of them can go there. Which one? Say its letter, too!",
  "Added. You'll practice it in the Daily Drill." : "Got it! You can practice it in the Daily Drill.",

  // ---- the names in the menus. (Not short words such as Easy or Draw: other screens use them too)
  "Set Up the Board" : "Line Everybody Up",
  "Example" : "Puzzle",
  "Chess Fundamentals by Capablanca" : "Chess Fundamentals, for Kids",
  "Find the Square" : "Who Lives Where?",
  "The Rook" : "Rumble the Rook",
  "The Bishop" : "Slink the Bishop",
  "The King" : "The Scaredy King",
  "The Pawn" : "Penny the Pawn",
  "Piece Values" : "Good Swap?",
  "Move Notation" : "The Secret Code"
}
