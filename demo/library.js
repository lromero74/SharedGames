// The packaged manual supplies the goal and instructions in every view.
import { manuals } from '../dist/card-manuals.js';
export const games = {
'Trick taking': {
spades:["Spades",manuals["spades"].goal,manuals["spades"].steps[0][1]],
hearts:["Hearts",manuals["hearts"].goal,manuals["hearts"].steps[0][1]],
bridge:["Bridge",manuals["bridge"].goal,manuals["bridge"].steps[0][1]],
euchre:["Euchre",manuals["euchre"].goal,manuals["euchre"].steps[0][1]]
},
'Draw & meld': {
'gin-rummy':["Gin Rummy",manuals["gin-rummy"].goal,manuals["gin-rummy"].steps[0][1]],
'rummy-500':["Rummy 500",manuals["rummy-500"].goal,manuals["rummy-500"].steps[0][1]],
canasta:["Canasta",manuals["canasta"].goal,manuals["canasta"].steps[0][1]],
cribbage:["Cribbage",manuals["cribbage"].goal,manuals["cribbage"].steps[0][1]],
'go-fish':["Go Fish",manuals["go-fish"].goal,manuals["go-fish"].steps[0][1]]
},
'Fast play': {
war:["War",manuals["war"].goal,manuals["war"].steps[0][1]],
'crazy-eights':["Crazy Eights",manuals["crazy-eights"].goal,manuals["crazy-eights"].steps[0][1]],
cheat:["Cheat",manuals["cheat"].goal,manuals["cheat"].steps[0][1]],
speed:["Speed",manuals["speed"].goal,manuals["speed"].steps[0][1]],
spoons:["Spoons",manuals["spoons"].goal,manuals["spoons"].steps[0][1]],
shalas:["Shalas",manuals["shalas"].goal,manuals["shalas"].steps[0][1]]
},
'Casino': {
blackjack:["Blackjack",manuals["blackjack"].goal,manuals["blackjack"].steps[0][1]],
'texas-holdem':["Texas Hold’em",manuals["texas-holdem"].goal,manuals["texas-holdem"].steps[0][1]],
'video-poker':["Video Poker",manuals["video-poker"].goal,manuals["video-poker"].steps[0][1]]
},
'Solo': {
solitaire:["Solitaire",manuals["solitaire"].goal,manuals["solitaire"].steps[0][1]],
freecell:["FreeCell",manuals["freecell"].goal,manuals["freecell"].steps[0][1]],
memory:["Memory",manuals["memory"].goal,manuals["memory"].steps[0][1]]
}};
export const catalog = Object.assign({},...Object.values(games));
