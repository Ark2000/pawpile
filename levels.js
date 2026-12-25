// Every level is a picture made of blocks. A block names its layer, the row and
// column where it starts, and its rows, with an X for a tile. `cats` are the
// places of the sleeping cats: column and row of the upper left of the four
// tiles that cover them. Half a step aside it takes only two, so that one cat
// wakes early.
import piles from './piles.json' with {type:'json'}
import {ramp} from './ramp.js'
const meadow=[
  {name:['小毯子','Little blanket'],cats:[[1,-.5],[2,1]],blocks:[
    [0,0,0,['.XXX.','XXXXX','XXXXX','.XXX.']],
    [1,1,1,['XXX','XXX']],
    [2,1.5,1.5,['XX']]]},
  {name:['小花','Flower'],cats:[[2,-.5],[4,2],[0,2]],blocks:[
    [0,0,0,['..XX..','.XXXX.','XXXXXX','XXXXXX','.XXXX.','..XX..']],
    [1,1,1.5,['.X.','XXX','XXX','.X.']],
    [2,2.5,2,['XX']]]},
  {name:['猫爪','Paw'],cats:[[1,-.5],[5,1],[2.5,4]],blocks:[
    [0,0,0,['.XX.XX.','XXX.XXX','XX...XX','..XXX..','.XXXXX.','.XXXXX.','..XXX..']],
    [1,1.5,0,['X.....X']],
    [1,3.5,1.5,['.XX.','XXXX','.XX.']],
    [2,4,2.5,['XX']]]},
  {name:['小鱼','Fish'],cats:[[2,-.5],[5,2],[2,3]],blocks:[
    [0,0,0,['..XXX..','.XXXX.X','XXXXXXX','XXXXXXX','.XXXX.X','..XXX..']],
    [1,1,1,['.XX.','XXXX','XXXX','.XX.']],
    [2,2,1.5,['XXX','XXX']]]},
  {name:['蘑菇','Mushroom'],cats:[[2,-.5],[5,2],[0,2],[2.5,4]],blocks:[
    [0,0,0,['..XXX..','.XXXXX.','XXXXXXX','XXXXXXX','..XXX..','..XXX..','..XXX..']],
    [1,1,1.5,['XXXX','XXXX']],
    [1,5,2.5,['XX']],
    [2,1.5,2,['XXX']]]},
  {name:['爱心','Heart'],cats:[[1,-.5],[5,2],[0,2],[2.5,4]],blocks:[
    [0,0,0,['.XX.XX.','XXXXXXX','XXXXXXX','XXXXXXX','.XXXXX.','..XXX..','...X...']],
    [1,1,.5,['XXXXXX','XXXXXX','.XXXX.','..XX..']],
    [2,1.5,1.5,['XXXX','.XX.']],
    [3,2,2.5,['XX']]]},
  {name:['小屋','Cottage'],cats:[[0,6.5],[5,6],[1,3],[4,3]],blocks:[
    [0,0,0,['...X.X.','..XXXX.','.XXXXX.','XXXXXXX','.XXXXX.','.XX.XX.','XXX.XXX','XXX.XXX']],
    [1,1.5,1.5,['.XX.','XXXX','.XX.']],
    [1,6,1,['X...X']],
    [2,2.5,2,['XXX']]]},
  {name:['蝴蝶','Butterfly'],cats:[[0,-.5],[6,0],[1,5],[5,5],[3,3]],blocks:[
    [0,0,0,['XX....XX','XXX..XXX','XXXXXXXX','.XXXXXX.','.XXXXXX.','XXXXXXXX','XXX..XXX','.X....X.']],
    [1,1.5,1,['X....X','XXXXXX','.XXXX.','X.XX.X']],
    [2,2.5,2.5,['XXX','XXX']],
    [3,3,3,['XX']]]},
  {name:['毛线球','Ball of yarn'],cats:[[2,-.5],[6,3],[0,3],[4,6],[3,3]],blocks:[
    [0,0,0,['..XXXX..','.XXXXXX.','XXXXXXXX','XXXXXXXX','XXXXXXXX','XXXXXXXX','.XXXXXX.','..XXXX..']],
    [1,2,1.5,['XXXXX','XXXXX','XXXXX','XXXXX']],
    [2,2.5,2,['XXXX','XXXX','XXXX']],
    [3,3,3,['XX','XX']]]},
  {name:['大猫头','Big cat'],cats:[[0,.5],[6,1],[1,6],[5,6],[3,4]],blocks:[
    [0,0,0,['.X....X.','XXX..XXX','XXXXXXXX','XXXXXXXX','XXXXXXXX','XXXXXXXX','XXXXXXXX','.XXXXXX.','..XXXX..']],
    [1,2.5,1,['XXXXXX','XXXXXX','XXXXXX','.XXXX.']],
    [2,3,2.5,['XXX','XXX']],
    [3,3.5,3,['XX']]]}
]
// Seven places with ten piles each. The meadow is drawn here, the rest in shapes.js.
export const levels=Object.entries({5:meadow,...piles}).flatMap(([place,list])=>list.map((level,n)=>({...level,place:+place,...ramp(+place,n)})))
