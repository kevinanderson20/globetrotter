/* Opening repertoires for the trainer. Each line is played from the start; "you" moves are drilled with
   spaced repetition, the other side's moves play themselves. Checked by tools/chess/mining/openings-check.js:
   every move legal, every one of your moves within reach of the engine's best. */
const REPS={
 italian:{side:"w",name:"Italian Game",sub:"1.e4, aiming the bishop at f7",
  plan:["Develop knights and the c4 bishop fast, then castle.","Play c3 and d3 for a solid center, then Re1 and Nbd2.","Later push d3–d4 to open the center when your pieces are ready.","Against other first moves (…c5, …e6, …c6, …d5) the same habits apply: center pawns, knights, bishops, castle."],
  lines:[
   ["Giuoco Pianissimo","e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O Re1 a6 Bb3 Ba7 Nbd2"],
   ["Two Knights, quiet","e4 e5 Nf3 Nc6 Bc4 Nf6 d3 Be7 O-O O-O Re1 d6 c3"],
   ["Philidor","e4 e5 Nf3 d6 d4 exd4 Nxd4 Nf6 Nc3 Be7 Bc4 O-O O-O"],
   ["Petrov","e4 e5 Nf3 Nf6 Nxe5 d6 Nf3 Nxe4 d4 d5 Bd3 Be7 O-O"],
   ["Sicilian","e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6 Be2 e5 Nb3 Be7 O-O"],
   ["Sicilian, …Nc6","e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6 Nc3 Bg7 Be3 Nf6 Bc4"],
   ["French","e4 e6 d4 d5 Nc3 Nf6 e5 Nfd7 f4 c5 Nf3 Nc6 Be3"],
   ["Caro-Kann","e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5 Ng3 Bg6 Nf3 Nd7 Bd3"],
   ["Scandinavian","e4 d5 exd5 Qxd5 Nc3 Qa5 d4 Nf6 Nf3 Bf5 Bc4 e6 Bd2"]]},
 london:{side:"w",name:"London System",sub:"1.d4 and the same setup every game",
  plan:["Same setup almost every game: d4, Bf4, e3, Nf3, c3, Bd3, Nbd2, castle.","Get the f4 bishop out before you play e3, or it gets locked in.","If they attack the bishop with …Nh5 or …Bd6, drop it back to g3.","Middlegame: Ne5 and a kingside attack with Qf3 or h4, or push e3–e4."],
  lines:[
   ["vs …d5 and …e6","d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3"],
   ["vs …d5 and …c5","d4 d5 Bf4 c5 e3 Nc6 c3 Nf6 Nd2 e6 Ngf3 Bd6 Bg3 O-O Bd3"],
   ["vs King's Indian","d4 Nf6 Bf4 g6 e3 Bg7 Nf3 O-O Be2 d6 h3"],
   ["vs …e6 and …c5","d4 Nf6 Bf4 e6 e3 c5 c3 Nc6 Nd2 d5 Ngf3 Bd6 Bg3 O-O Bd3"],
   ["vs Dutch","d4 f5 Bf4 Nf6 e3 e6 Nf3 Be7 Bd3 O-O Nbd2"],
   ["vs …Bf5","d4 d5 Bf4 Bf5 e3 e6 Nf3 Nf6 Bd3 Bxd3 Qxd3 c5 c3"]]},
 black:{side:"b",name:"Solid Black",sub:"…e5 against 1.e4, …d5 against 1.d4",
  plan:["Answer 1.e4 with …e5 and 1.d4 with …d5: claim the center at once.","Knights before bishops, then castle. Don't move the same piece twice early.","If the queen comes out early (Qh5 or Qf3), defend f7 with …g6 or …Nf6, not by moving the king.","Against 1.d4, keep d5 strong with …e6 and free your game later with …c5."],
  lines:[
   ["Italian","e4 e5 Nf3 Nc6 Bc4 Bc5 c3 Nf6 d3 d6 O-O O-O"],
   ["Ruy Lopez","e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7 Re1 b5 Bb3 d6 c3 O-O"],
   ["Scotch","e4 e5 Nf3 Nc6 d4 exd4 Nxd4 Nf6 Nc3 Bb4 Nxc6 bxc6 Bd3 d5"],
   ["Early queen","e4 e5 Qh5 Nc6 Bc4 g6 Qf3 Nf6 Ne2 Bg7"],
   ["Four Knights","e4 e5 Nc3 Nf6 Nf3 Nc6 Bb5 Bb4 O-O O-O d3 d6"],
   ["Queen's Gambit","d4 d5 c4 e6 Nc3 Nf6 Bg5 Be7 e3 O-O Nf3 h6 Bh4 b6"],
   ["QG Exchange","d4 d5 c4 e6 Nc3 Nf6 cxd5 exd5 Bg5 Be7 e3 O-O Bd3 Nbd7"],
   ["vs London","d4 d5 Bf4 Nf6 e3 e6 Nf3 c5 c3 Nc6 Nbd2 Bd6 Bg3 O-O Bd3"],
   ["vs Colle","d4 d5 Nf3 Nf6 e3 e6 Bd3 c5 c3 Nc6 Nbd2 Bd6 O-O O-O"]]}};
