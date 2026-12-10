/* ---------- chess lessons ----------
   Positions are written as piece lists (P("Kg1 Qd1 e4", "Kg8 f7", "w")) and turned into FEN at build time.
   Drill types:
     puzzle  find the move(s). sol lists your moves (UCI); the opponent's replies are filled in by the engine at build
             time (tools/chess/check.js), which also lists any other moves that win just as well (they're accepted too).
     line    an opening: you play your side's moves of a main line, the other side's moves play themselves.
     tap     tap a square on the board (answers: squares). Used for pattern-spotting in strategy.
     goal    make a move of a certain kind (e.g. any rook move to the d-file): accept = list of from-to patterns.
     play    play it out against the engine until you reach the goal: mate, promote, catch, or hold (a draw for n moves).
     choice  a question about the position with buttons.
   Every puzzle and play drill is checked by Stockfish before it ships. */
const LESSON_UNITS=[
 {key:"tac", name:"Tactics", sub:"Win material with forks, pins, skewers and more", c:"#d9534f"},
 {key:"mate", name:"Checkmate patterns", sub:"The shapes most games end with", c:"#7b4fc9"},
 {key:"open", name:"Openings", sub:"Principles, then two openings for each color", c:"#2a9d6a"},
 {key:"strat", name:"Strategy", sub:"Good pieces, open files, outposts, pawn structure", c:"#2f6fd6"},
 {key:"end", name:"Endgames", sub:"Basic mates, king and pawn, rook endings", c:"#c47a12"}
];
const LESSONS_SRC=[
/* ================= TACTICS ================= */
{id:"fork", u:"tac", title:"Forks", sub:"One piece, two targets",
 intro:[
  {t:"A fork is one piece attacking two things at once. Your opponent can only save one of them.", p:["Kg1 Nc7 a2 b2 f2 g2 h2","Ke8 Ra8 b7 f7 g7 h7","b"], arrows:"c7e8 c7a8"},
  {t:"Knights are the best forkers: they jump, so nothing can block them, and they attack in a ring of eight squares. Always check whether a knight check also hits something else."},
  {t:"The deadliest forks come with check, because the opponent has to deal with the king first. Kings, queens and loose (undefended) pieces are the targets to look for."}],
 drills:[
  {k:"puzzle", p:["Kg1 Nb5 a2 b2 f2 g2 h2","Ke8 Ra8 b7 f7 g7 h7","w"], sol:["b5c7","c7a8"], hint:"Which knight move gives check?",
   why:["Nc7+ checks the king and attacks the rook at the same time.","The king had to move, so the rook falls."]},
  {k:"puzzle", p:["Kg1 Nd5 a2 b2 f2 g2 h2","Kg8 Qc8 a7 b7 f7 g7 h7","w"], sol:["d5e7","e7c8"], hint:"Look for a knight check that also hits the queen.",
   why:["Ne7+ attacks the king and the queen. This is called a royal fork.","Knight takes queen."]},
  {k:"puzzle", p:["Kg1 Qd1 a2 f2 g2 h2","Kg8 Ra8 a7 g7 h7","w"], sol:["d1d5","d5a8"], hint:"The queen can check on a diagonal.",
   why:["Qd5+ checks along the diagonal to g8 and lines up with the rook on a8.","The king steps aside and the rook goes."]},
  {k:"puzzle", p:["Kg1 Bc1 d4 e4 a2 f2 g2 h2","Kg8 Nf6 Bd6 a7 c6 f7 g7 h7","w"], sol:["e4e5"], hint:"Even a pawn can fork.",
   why:["e5 attacks the knight and the bishop at once, and d4 protects the pawn. One of them is lost."]},
  {k:"puzzle", p:["Kg1 Ne5 a2 b2 f2 g2 h2","Kh8 Qe7 a7 b7 c7 g7","w"], sol:["e5g6","g6e7"], hint:"A knight check that also reaches e7.",
   why:["Ng6+ checks the king and attacks the queen. With the f- and h-pawns gone, nothing can take the knight.","The king moved, and the queen is gone."]}
 ]},
{id:"pin", u:"tac", title:"Pins", sub:"Freeze a piece in place",
 intro:[
  {t:"A pin attacks a piece that can't move without exposing something more valuable behind it.", p:["Kg1 Bb5 d4 f2 g2 h2","Ke8 Nc6 a7 b7 f7 g7 h7","w"], arrows:"b5e8", circles:"c6"},
  {t:"When the king is behind, the pin is absolute: the pinned piece can't legally move at all. Only bishops, rooks and queens can pin, because pins need a straight line."},
  {t:"A pinned piece is a sitting target. Attack it again, ideally with a pawn, and it falls."}],
 drills:[
  {k:"puzzle", p:["Kg1 Bb5 d4 f2 g2 h2","Ke8 Nc6 a7 b7 f7 g7 h7","w"], sol:["d4d5"], hint:"The knight can't move. Attack it.",
   why:["d5 attacks the pinned knight. It can't run because the king is behind it, so you win a piece."]},
  {k:"puzzle", p:["Kf2 Ra1 Bd2 g2 h2","Ke8 Qe5 f7 g7 h7","w"], sol:["a1e1"], hint:"Line up with the queen and the king.",
   why:["Re1 pins the queen to the king. The queen can only take the rook, and your king takes back: you trade a rook for a queen."]},
  {k:"puzzle", p:["Kg1 Be2 Rc1 b3 f2 g2 h2","Kg8 Qf7 Ra8 a7 g7 h7","w"], sol:["e2c4"], hint:"Find the diagonal from the queen to the king.",
   why:["Bc4 pins the queen to the king. The queen can take the bishop, but b3 takes back: a queen for a bishop."]},
  {k:"puzzle", p:["Kg1 Re1 Bd2 a2 b2 f2 g2 h2","Ke8 Be7 a6 f7 g7 h7","w"], sol:["d2b4"], hint:"The bishop on e7 is pinned. Hit it again.",
   why:["The bishop on e7 is pinned by your rook. Attacking it a second time wins it: the king can't take back on e7 because it would still be on the rook's file."]}
 ]},
{id:"skewer", u:"tac", title:"Skewers", sub:"A pin in reverse",
 intro:[
  {t:"A skewer attacks a valuable piece first. When it steps out of the way, you take the piece behind it.", p:["Kg1 Ra6 f2 g2 h2","Ke6 Rh6 a7 g5","b"], arrows:"a6e6 e6h6"},
  {t:"Like pins, skewers need a straight line, so bishops, rooks and queens do the work. Check is the strongest way to start one: the king must move and leave its partner behind."}],
 drills:[
  {k:"puzzle", p:["Kg1 Ra1 f2 g2 h2","Ke6 Rh6 a7 g5","w"], sol:["a1a6","a6h6"], hint:"Check the king along the 6th rank.",
   why:["Ra6+ checks the king, with the rook lined up behind it.","The king had to step off the rank, so the rook on h6 is yours."]},
  {k:"puzzle", p:["Kg1 Be1 f2 g2 h2","Kd6 Qf8 a7 g7 h7","w"], sol:["e1b4","b4f8"], hint:"A bishop check on the diagonal toward f8.",
   why:["Bb4+ checks the king, and the queen sits on the same diagonal behind it.","The king moved, and the queen falls."]},
  {k:"puzzle", p:["Kg1 Bf3 a2 g2 h2","Kf7 Rg8 b5 h7","w"], sol:["f3d5"], hint:"Check the king on the diagonal that also runs to g8.",
   why:["Bd5+ checks the king, and the rook on g8 is behind it on the same diagonal. When the king moves, the rook goes."]}
 ]},
{id:"disco", u:"tac", title:"Discovered attacks", sub:"Move one piece, unleash another",
 intro:[
  {t:"Move one piece out of the way and the piece behind it attacks. You get two threats in one move: the piece you moved, and the line you opened.", p:["Kg1 Re1 Ne4 a2 f2 g2 h2","Ke8 Qd3 a7 f7 g7 h7","w"], arrows:"e1e8 e4c5"},
  {t:"A discovered check is the strongest kind. The opponent has to answer the check, so the piece you moved can go anywhere and grab something."}],
 drills:[
  {k:"puzzle", p:["Kg1 Re1 Ne4 a2 f2 g2 h2","Ke8 Qd3 a7 f7 g7 h7","w"], sol:["e4c5"], hint:"Move the knight off the e-file with a threat.",
   why:["Nc5+ uncovers check from the rook and attacks the queen. Black has to deal with the check, then you take the queen."]},
  {k:"puzzle", p:["Kg1 Bb2 Nd4 f2 g2 h2","Kh8 Qd8 a7 g6 h7","w"], sol:["d4e6"], hint:"Your bishop is aimed at the king. Move the knight with a threat.",
   why:["The knight jumps out of the bishop's way with check from the bishop, and it attacks the queen. The queen is lost."]},
  {k:"puzzle", p:["Kg1 Rd1 Bd3 a2 f2 g2 h2","Kg8 Qd7 a7 f7 g7 h7","w"], sol:["d3h7","d1d7"], hint:"The bishop is blocking your rook. Move it with check.",
   why:["Bxh7+ gives check and opens the d-file for your rook.","The king had to answer the check, and now the queen on d7 falls."]}
 ]},
{id:"defender", u:"tac", title:"Removing the defender", sub:"Take away the guard",
 intro:[
  {t:"If a piece or square is defended only once, attack the defender. Capture it, chase it away, or lure it somewhere else, and what it was guarding falls."},
  {t:"Ask yourself: what is that piece doing? A knight guarding the square in front of the king is often the only thing stopping mate.", p:["Kg1 Qh5 Bd3 Bg5 a2 b2 f2 g2 h2","Kg8 Ra8 Rf8 Nf6 a7 b7 f7 g7 h7","w"], arrows:"g5f6 h5h7", circles:"f6"}],
 drills:[
  {k:"puzzle", p:["Kg1 Qh5 Bd3 Bg5 a2 b2 f2 g2 h2","Kg8 Ra8 Rf8 Nf6 a7 b7 f7 g7 h7","w"], sol:["g5f6"], hint:"Which black piece stops Qxh7 mate?",
   why:["Bxf6 removes the knight that guards h7. If Black takes back, Qxh7 is checkmate, so Black just loses the knight."]},
  {k:"puzzle", p:["Kg1 Rd1 e4 a2 f2 g2 h2","Kg8 Bd7 Nf6 a7 f7 g7 h7","w"], sol:["e4e5"], hint:"The knight protects the bishop. Chase the knight.",
   why:["e5 attacks the knight, the bishop's only defender. If the knight moves, Rxd7 wins the bishop; if it stays, you take the knight."]},
  {k:"puzzle", p:["Kg1 Qd2 Rd1 f2 g2 h2","Kg8 Rd8 Qe7 a7 f7 g7 h7","w"], sol:["d2d8"], hint:"Black's back rank is weak. The queen on e7 is its only guard.",
   why:["Qxd8+! If Black takes back with the queen, Rxd8 is checkmate, because the queen was the back rank's only guard. If Black blocks with ...Qf8, you take that too and you're a rook up."]}
 ]},
/* ================= CHECKMATES ================= */
{id:"backrank", u:"mate", title:"Back-rank mate", sub:"The king trapped behind its own pawns",
 intro:[
  {t:"A king behind three unmoved pawns has no air. A rook or queen on the back rank gives checkmate.", p:["Kg1 Rd8 f2 g2 h2","Kg8 a7 f7 g7 h7","b"], arrows:"d8g8"},
  {t:"The cure is cheap: one pawn move like h3 or h6 gives your king a flight square. Watch for it on both sides."}],
 drills:[
  {k:"puzzle", p:["Kg1 Rd1 f2 g2 h2","Kg8 Qb2 a7 f7 g7 h7","w"], sol:["d1d8"], hint:"Black's king has no air.", why:["Rd8 is checkmate. The pawns on f7, g7 and h7 trap their own king."]},
  {k:"puzzle", p:["Kg1 Rd1 Rd2 f2 g2 h2","Kg8 Rd8 a7 f7 g7 h7","w"], sol:["d2d8"], hint:"Two rooks on one file beat one.",
   why:["Rxd8 is checkmate. Your second rook protects the first, so nothing can take back, and the pawns block the king in."]}
 ]},
{id:"smother", u:"mate", title:"Smothered mate", sub:"A knight mates a boxed-in king",
 intro:[
  {t:"When a king is surrounded by its own pieces, a single knight can give checkmate. Nothing can block a knight check.", p:["Kg1 Nf7 f2 g2 h2","Kh8 Rg8 a7 g7 h7","b"], arrows:"f7h8"},
  {t:"The famous version sacrifices the queen on g8 to force the rook into the corner, then the knight mates on f7."}],
 drills:[
  {k:"puzzle", p:["Kg1 Ng5 f2 g2 h2","Kh8 Rg8 a7 g7 h7","w"], sol:["g5f7"], hint:"The king has no squares at all.", why:["Nf7 is checkmate. The king is smothered by its own rook and pawns."]},
  {k:"puzzle", p:["Kg1 Qe6 Bc4 Ng5 f2 g2 h2","Kh8 Rf8 a7 b7 g7 h7","w"], sol:["e6g8","g5f7"], hint:"Give up the queen on g8.",
   why:["Qg8+! The king can't take because of your bishop, so the rook must.","Nf7 is a smothered mate."]}
 ]},
{id:"queenmates", u:"mate", title:"Queen and friends", sub:"Mate with a protected queen",
 intro:[
  {t:"The queen next to the enemy king is checkmate when something protects her and the king has no squares left. The protector can be a pawn, a bishop, a knight or your own king."}],
 drills:[
  {k:"puzzle", p:["Kg6 Qf1","Kh8","w"], sol:["f1f8"], hint:"Your king covers g7 and h7.", why:["Qf8 is checkmate: the queen checks along the back rank and your king covers the other squares."]},
  {k:"puzzle", p:["Kg1 Qh5 Ng5 f2 g2 h2","Kg8 Rf8 Ra8 a7 b7 f7 g7 h7","w"], sol:["h5h7"], hint:"The knight protects h7.", why:["Qxh7 is checkmate: the knight on g5 protects the queen, and the king has nowhere to go."]},
  {k:"puzzle", p:["Kg1 Qh6 f6 f2 g2 h2","Kg8 Rf8 Ra8 a7 b7 f7 g6 h7","w"], sol:["h6g7"], hint:"The pawn on f6 is a great helper.", why:["Qg7 is checkmate: the pawn on f6 protects the queen, and the rook on f8 blocks the king's last square."]}
 ]},
/* ================= OPENINGS ================= */
{id:"principles", u:"open", title:"Opening principles", sub:"Center, develop, castle",
 intro:[
  {t:"Three rules carry you through any opening: fight for the center with pawns and pieces, develop your knights and bishops toward the middle, and castle early to get your king safe."},
  {t:"A few don'ts: don't move the same piece twice without a reason, don't bring the queen out early where it gets chased, and don't grab pawns while your pieces are still at home."}],
 drills:[
  {k:"puzzle", fen:"r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 3 3", sol:["g7g6"], hint:"White threatens Qxf7 checkmate.",
   why:["g6 kicks the queen and blocks the attack on f7. Qe7 or Qf6 also stop the mate, but g6 gains time by hitting the queen."]},
  {k:"puzzle", fen:"rnbqkbnr/pppp1ppp/8/4p3/4P3/8/PPPP1PPP/RNBQKBNR w KQkq - 0 2", sol:["g1f3"], hint:"Develop with a threat.",
   why:["Nf3 develops a knight toward the center and attacks the e5 pawn. Developing with tempo is the ideal opening move."]},
  {k:"puzzle", fen:"r1bqkb1r/pppp1ppp/2n2n2/4p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", sol:["e1g1"], hint:"Your king is still in the middle.",
   why:["Castling gets your king to safety and brings the rook toward the center. Now is the right moment: nothing is hanging."]}
 ]},
{id:"italian", u:"open", title:"The Italian Game", sub:"Play it as White", side:"w",
 intro:[
  {t:"The Italian Game is one of the oldest and most natural openings. White develops fast, aims a bishop at f7, and builds a strong center slowly."}],
 drills:[
  {k:"line", side:"w", moves:"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7 h2h3 h7h6 b1d2",
   notes:{"e2e4":"Grab the center and open lines for the queen and bishop.","g1f3":"Develop with a threat: the knight attacks e5.","f1c4":"The bishop aims at f7, the weakest point around Black's king.","c2c3":"Prepares d4 to build a big center, and gives the bishop a safe retreat later.","d2d3":"Solid: protects e4 and opens the way for your other bishop.","e1g1":"King to safety, and the rook comes toward the center.","f1e1":"The rook backs up e4 and the center.","c4b3":"Step back before ...b5 can hit the bishop with tempo.","h2h3":"Stops ...Bg4 pinning your knight, and ...Ng4 jumping in.","b1d2":"The last minor piece heads for f1 and g3 on its way to the kingside. You're fully developed."},
   theirs:{"e7e5":"Black claims the center too.","b8c6":"Black develops and defends e5.","f8c5":"Black's bishop mirrors yours.","g8f6":"Black develops and hits e4.","d7d6":"Black supports e5.","e8g8":"Black castles too.","a7a6":"Black makes room for the bishop.","c5a7":"Black keeps the bishop on its long diagonal.","h7h6":"Black stops Bg5."}}
 ]},
{id:"e5black", u:"open", title:"Meeting 1.e4 with 1...e5", sub:"The same ideas as Black", side:"b",
 intro:[
  {t:"Answering 1.e4 with 1...e5 gives you an equal share of the center. Against the Italian you can mirror White's calm setup: develop, castle, and keep your bishop on the long diagonal."}],
 drills:[
  {k:"line", side:"b", moves:"e2e4 e7e5 g1f3 b8c6 f1c4 f8c5 c2c3 g8f6 d2d3 d7d6 e1g1 e8g8 f1e1 a7a6 c4b3 c5a7 h2h3 h7h6",
   notes:{"e7e5":"Take your share of the center.","b8c6":"Develop and defend e5.","f8c5":"An active bishop aimed at f2.","g8f6":"Develop and attack e4.","d7d6":"Back up e5 and open your light bishop.","e8g8":"King to safety.","a7a6":"Make room: if White plays d4, your bishop can step back to a7.","c5a7":"Keep the bishop on its best diagonal, out of reach of d4.","h7h6":"Stop Bg5 pinning your knight. Both sides are developed and the game is balanced."},
   theirs:{"e2e4":"White opens with the king's pawn.","g1f3":"White attacks e5.","f1c4":"The Italian bishop aims at f7.","c2c3":"White prepares d4.","d2d3":"White goes for a slow build-up.","e1g1":"White castles.","f1e1":"White's rook supports e4.","c4b3":"White tucks the bishop away.","h2h3":"White stops ...Bg4."}}
 ]},
{id:"qg", u:"open", title:"The Queen's Gambit", sub:"Play it as White", side:"w",
 intro:[
  {t:"1.d4 and 2.c4 offer a pawn to pull Black's d-pawn away from the center. It isn't a real gambit: if Black takes, White wins the pawn back. Most players decline with 2...e6, keeping a solid center."}],
 drills:[
  {k:"line", side:"w", moves:"d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6 g5h4 b7b6 c4d5 f6d5 h4e7 d8e7 c3d5 e6d5",
   notes:{"d2d4":"Claim the center with the queen's pawn.","c2c4":"Challenge d5 from the side.","b1c3":"Develop and add pressure to d5.","c1g5":"Pin the knight to the queen behind it on d8.","e2e3":"Open a path for the light bishop and support d4.","g1f3":"Develop and prepare to castle.","g5h4":"Keep the pin instead of giving up the bishop.","c4d5":"Release the tension on your terms.","h4e7":"Trade bishops to take away Black's piece play.","c3d5":"Trade knights. Black is left with pawns on d5 and c7 that can become targets."},
   theirs:{"d7d5":"Black mirrors with the d-pawn.","e7e6":"Black declines and keeps d5 solid.","g8f6":"Black develops and guards d5.","f8e7":"Black breaks the pin in advance.","e8g8":"Black castles.","h7h6":"Black asks the bishop what it wants.","b7b6":"Black prepares ...Bb7.","f6d5":"Black recaptures with the knight.","d8e7":"Black takes back with the queen.","e6d5":"Black recaptures toward the center."}}
 ]},
{id:"qgd", u:"open", title:"The Queen's Gambit Declined", sub:"Meeting 1.d4 as Black", side:"b",
 intro:[
  {t:"Against 1.d4 2.c4, the Queen's Gambit Declined (2...e6) is one of the most respected defenses in chess. You hold d5 with pawns, develop quietly, and trade pieces to ease the pressure."}],
 drills:[
  {k:"line", side:"b", moves:"d2d4 d7d5 c2c4 e7e6 b1c3 g8f6 c1g5 f8e7 e2e3 e8g8 g1f3 h7h6 g5h4 b7b6 c4d5 f6d5 h4e7 d8e7 c3d5 e6d5",
   notes:{"d7d5":"Match White in the center.","e7e6":"Decline the gambit and keep d5 rock solid.","g8f6":"Develop and guard d5.","f8e7":"Unpin in advance: the knight is no longer stuck.","e8g8":"King to safety.","h7h6":"Ask the bishop: trade or retreat?","b7b6":"Prepare ...Bb7 to fight for the long diagonal.","f6d5":"Recapture with the knight and offer trades.","d8e7":"Take back with the queen: one less attacker for White.","e6d5":"Recapture toward the center. Your bishop on c8 will come to b7 or e6, and the position is solid."},
   theirs:{"d2d4":"White takes the center.","c2c4":"The Queen's Gambit.","b1c3":"White adds pressure to d5.","c1g5":"White pins your knight.","e2e3":"White opens the light bishop.","g1f3":"White develops.","g5h4":"White keeps the pin.","c4d5":"White releases the tension.","h4e7":"White trades bishops.","c3d5":"White trades knights."}}
 ]},
/* ================= STRATEGY ================= */
{id:"pieces", u:"strat", title:"Good and bad pieces", sub:"Find your worst piece and fix it",
 intro:[
  {t:"A bishop is bad when your own pawns sit on its color and block it. A knight is bad on the edge, where it controls half as many squares. Your plan is often simple: improve your worst piece."}],
 drills:[
  {k:"tap", p:["Kg1 Bd2 Bd3 a3 b4 c5 d4 e5 f2 g2 h2","Kg8 Bc8 a6 b5 c6 d5 e6 f7 g7 h7","w"], ans:["d2"], q:"Tap White's bad bishop.",
   why:"White's pawns on a3, b4, c5, d4 and e5 all stand on dark squares, so the dark-squared bishop on d2 is stuck behind them. The bishop on d3 is the good one."},
  {k:"tap", p:["Kg1 Ne4 Nh3 Rd1 a2 b2 c3 f2 g2","Kg8 Rd8 Ne6 a7 b7 c6 f7 g7 h7","w"], ans:["h3"], q:"Tap White's worst piece.",
   why:"A knight on the rim is dim: on h3 it controls just four squares. In the center, like the one on e4, a knight reaches eight."},
  {k:"goal", p:["Kg1 Ne4 Nh3 Rd1 a2 b2 c3 f2 g2","Kg8 Rd8 Ne6 a7 b7 c6 f7 g7 h7","w"], accept:["h3f4","h3g5"], q:"Improve that knight with one move.",
   why:"From f4 or g5 the knight joins the game and eyes central squares. One move turned your worst piece into a useful one."}
 ]},
{id:"files", u:"strat", title:"Rooks on open files", sub:"Give your rooks a highway",
 intro:[
  {t:"Rooks need open lines. A file with no pawns on it is an open file: put a rook there and it can reach deep into the enemy camp, often all the way to the 7th rank."}],
 drills:[
  {k:"goal", p:["Kg1 Ra1 Rf1 Nf3 a2 b2 c3 e4 f2 g2 h2","Kg8 Ra8 Rf8 Nf6 a7 b7 c6 e5 f7 g7 h7","w"], accept:["a1d1","f1d1"], q:"Put a rook on the open file.",
   why:"The d-file has no pawns at all. A rook on d1 controls it all the way to d8, and Black has to deal with it."},
  {k:"goal", p:["Kg1 Rd1 a2 b2 f2 g2 h2","Kg8 Rc8 a7 b7 f7 g7 h7","w"], accept:["d1d7"], q:"Use the open file: where does your rook belong?",
   why:"A rook on the 7th rank attacks the pawns that are still at home and traps the king on the back rank. It's often worth a pawn."}
 ]},
{id:"outposts", u:"strat", title:"Outposts", sub:"A home for your knight",
 intro:[
  {t:"An outpost is a square in the enemy half that no enemy pawn can ever attack, protected by one of your pawns. A knight planted there can't be chased away."}],
 drills:[
  {k:"tap", p:["Kg1 Ne3 c4 e4 a2 b2 f2 g2 h2","Kg8 Bd7 a7 b7 d6 e5 f7 g7 h7","w"], ans:["d5"], q:"Tap the best outpost square for White's knight.",
   why:"d5 is protected by your pawns on c4 and e4, and Black has no c-pawn or e-pawn behind it that could ever attack it."},
  {k:"goal", p:["Kg1 Ne3 c4 e4 a2 b2 f2 g2 h2","Kg8 Bd7 a7 b7 d6 e5 f7 g7 h7","w"], accept:["e3d5"], q:"Now put the knight there.",
   why:"On d5 the knight is a monster: it attacks c7, e7, f6 and b6, and Black can only remove it by giving up the bishop."}
 ]},
{id:"pawns", u:"strat", title:"Pawn structure", sub:"Weak pawns and strong ones",
 intro:[
  {t:"Pawns can't move backward, so their weaknesses are permanent. An isolated pawn has no friendly pawns on the files next to it. Doubled pawns sit on the same file. A passed pawn has no enemy pawns in front of it or on the files beside it, and it wants to run."}],
 drills:[
  {k:"tap", p:["Kg1 a2 b2 d4 f2 g2 h2","Kg8 a7 b7 e6 f7 g7 h7","w"], ans:["d4"], q:"Tap White's isolated pawn.",
   why:"There are no White pawns on the c-file or the e-file, so nothing can ever protect d4 with a pawn. It has to be guarded by pieces."},
  {k:"tap", p:["Kg1 a2 c2 c3 f2 g2 h2","Kg8 a7 b7 c7 f7 g7 h7","w"], ans:["c2","c3"], q:"Tap one of White's doubled pawns.",
   why:"The pawns on c2 and c3 share a file. They can't protect each other, and the back one is stuck behind the front one."},
  {k:"tap", p:["Kg1 a4 e3 f2 g2 h2","Kg8 e6 f7 g7 h7","w"], ans:["a4"], q:"Tap White's passed pawn.",
   why:"No Black pawn stands on the a-file or b-file to stop the a-pawn. In an endgame, a passed pawn like this can decide the game."}
 ]},
/* ================= ENDGAMES ================= */
{id:"kqk", u:"end", title:"Mate with king and queen", sub:"Shrink the box",
 intro:[
  {t:"With a king and queen you can always force checkmate. Use the queen to fence the enemy king in, a knight's move away from it. Each move, shrink the fence."},
  {t:"When the king is stuck on the edge, bring your own king close and mate. Watch out for stalemate: always leave the enemy king at least one move."}],
 drills:[{k:"play", p:["Kd3 Qd2","Ke5","w"], goal:"mate", limit:20, q:"Checkmate the king within 20 moves."}]},
{id:"krk", u:"end", title:"Mate with king and rook", sub:"Use your king",
 intro:[
  {t:"A rook alone can't mate: it needs the king. Use the rook to cut the enemy king off along a rank or file, bring your king in front of it, and push it to the edge one row at a time."},
  {t:"The key moment: when the kings face each other with one square between, a rook check along the edge is mate."}],
 drills:[{k:"play", p:["Ke2 Ra1","Ke5","w"], goal:"mate", limit:32, q:"Checkmate the king within 32 moves."}]},
{id:"kpk", u:"end", title:"King and pawn", sub:"The opposition",
 intro:[
  {t:"In king-and-pawn endings, your king leads the pawn. Kings can't stand next to each other, so they push each other around. Having the opposition means the kings face each other with one square between and the other side has to move."},
  {t:"Rule of thumb: get your king in front of your pawn, and take the opposition when it matters."}],
 drills:[{k:"play", p:["Ke3 e2","Ke6","w"], goal:"promote", limit:25, q:"Win: promote the pawn and keep it."}]},
{id:"square", u:"end", title:"The rule of the square", sub:"Can the king catch the pawn?",
 intro:[
  {t:"Draw a square from the pawn to its promotion square, as wide as it is tall. If the defending king can step inside that square, it catches the pawn. If not, the pawn queens."}],
 drills:[
  {k:"choice", p:["Kh4","Kh8 b4","w"], q:"White to move. Can the white king catch the b-pawn?", opts:["Yes","No"], ans:"No",
   why:"The square runs from b4 to e1. White's king on h4 is three files too far, and even after one step it's still outside. The pawn queens."},
  {k:"choice", p:["Kf3","Kh8 b4","w"], q:"White to move. Can the white king catch the b-pawn?", opts:["Yes","No"], ans:"Yes",
   why:"One step to e3 or e4 puts the king inside the square from b4 to e1, and it catches the pawn in time."},
  {k:"play", p:["Kf3","Kh8 b4","w"], goal:"catch", limit:8, q:"Catch the pawn."}
 ]},
{id:"rook", u:"end", title:"Rook endgames", sub:"Activity is everything",
 intro:[
  {t:"Rook endings are the most common endings. Two ideas win most of them: put your rook behind passed pawns, and keep your king active. A passive rook stuck defending loses."}],
 drills:[{k:"play", p:["Kg1 Ra1 a5 f2 g2 h2","Kg8 Ra8 f7 g7 h7","w"], goal:"promote", limit:40, q:"Turn the extra a-pawn into a queen."}]}
];
