// The ground of every pile after the meadow, drawn by hand: ten for each place,
// from easy to hard. design.js stacks the upper tiles and beds the cats.
const draw=text=>text.trim().split('\n\n').map(part=>{
  const [head,...rows]=part.split('\n').map(row=>row.trim()),[zh,en]=head.split('|'),wide=Math.max(...rows.map(r=>r.length))
  return {name:[zh,en],rows:rows.map(r=>r.padEnd(wide,'.'))}
})
export const shapes={
6:draw(`
花瓣|Petal
.XX.XX.
XXXXXXX
XXXXXXX
.XXXXX.
..XXX..

纸灯笼|Paper lantern
..XXX..
.XXXXX.
XXXXXXX
XXXXXXX
.XXXXX.
..XXX..

纸伞|Parasol
...X...
..XXX..
.XXXXX.
XXXXXXX
XXXXXXX
...X...
...X...
..XX...

茶壶|Teapot
...XX...
..XXXX..
XXXXXXXX
X.XXXXXX
XXXXXXX.
.XXXXXX.
..XXXX..

团子|Dango
...XXX.
..XXXXX
..XXXXX
.XXXXX.
XXXXX..
XXXXX..
.XXX...
XX.....

小桥|Bridge
..XXXX..
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXX..XXX
XX....XX
XX....XX

鸟居|Torii
XXXXXXXX
XXXXXXXX
.XX..XX.
XXXXXXXX
.XX..XX.
.XX..XX.
.XX..XX.
XXX..XXX

招财猫|Lucky cat
X.....XX
XX...XXX
XXXXXXXX
XXXXXXXX
XXXXXXX.
.XXXXXX.
.XXXXXX.
XXXXXXX.
XXXXXXX.

宝塔|Pagoda
...XX...
.XXXXXX.
..XXXX..
XXXXXXXX
.XXXXXX.
XXXXXXXX
.XXXXXX.
.XX..XX.
XXX..XXX

大樱花|Cherry blossom
..XX.XX.
.XXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXXX.XXX
.XX...X.
`),
7:draw(`
贝壳|Seashell
..XXX..
.XXXXX.
XXXXXXX
XXXXXXX
.XXXXX.
..XXX..

小水桶|Bucket
.XXXXX.
XX...XX
XXXXXXX
XXXXXXX
.XXXXX.
.XXXXX.

海星|Starfish
...X...
..XXX..
XXXXXXX
.XXXXX.
.XXXXX.
XXX.XXX
XX...XX

帆船|Sailboat
...XX...
..XXXX..
.XXXXX..
XXXXXX..
...XX...
XXXXXXXX
.XXXXXX.
..XXXX..

鲸鱼|Whale
X.X.....
XXX..XX.
.X.XXXXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.

螃蟹|Crab
XX....XX
XX....XX
.XXXXXX.
XXXXXXXX
XXXXXXXX
.XXXXXX.
XX.XX.XX
X......X

椰子树|Palm tree
.XXX.XX.
XXXXXXXX
XXXXXXXX
XX.XX.XX
X..XX..X
...XX...
..XXX...
.XXXXXX.
XXXXXXXX

海龟|Turtle
...XX...
XX.XX.XX
XXXXXXXX
.XXXXXX.
XXXXXXXX
XXXXXXXX
.XXXXXX.
XXXXXXXX
XX....XX

灯塔|Lighthouse
...XX...
..XXXX..
.XXXXXX.
..XXXX..
..XXXX..
.XXXXXX.
.XXXXXX.
XXXXXXXX
XXXXXXXX

沙堡|Sandcastle
X.X..X.X
XXX..XXX
XXX..XXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
XXX..XXX
XXX..XXX
XXXXXXXX
`),
8:draw(`
橡果|Acorn
...X...
.XXXXX.
XXXXXXX
XXXXXXX
.XXXXX.
..XXX..

树叶|Leaf
....XXX
..XXXXX
.XXXXXX
XXXXXX.
XXXXX..
XXXX...
X......

蜗牛|Snail
..XXX...
.XXXXX.X
XXXXXX.X
XXXXXXXX
XXXXXXX.
XXXXXXX.

树桩|Tree stump
.XXXXXX.
XXXXXXXX
XXXXXXXX
.XXXXXX.
.XXXXXX.
XXXXXXXX
XX.XX.XX

刺猬|Hedgehog
..X.X.X.
.XXXXXXX
.XXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXXX
.XX..XX.

猫头鹰|Owl
XX....XX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.
.XXXXXX.
.XXXXXX.
..XXXX..
..X..X..

蘑菇屋|Mushroom house
..XXXX..
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXXXXXXX
..XXXX..
..XXXX..
..X..X..
.XX..XX.

狐狸|Fox
XX....XX
XXX..XXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.
..XXXX..
...XX...

小鹿|Deer
X.X..X.X
XXX..XXX
.XX..XX.
XXXXXXXX
.XXXXXX.
.XXXXXX.
.XXXXXX.
..XXXX..
..XXXX..

老树|Old tree
..XXXXX.
.XXXXXXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.
...XX...
..XXXX..
.XXXXXX.
`),
9:draw(`
苹果|Apple
...X...
XXX.XXX
XXXXXXX
XXXXXXX
.XXXXX.
.XX.XX.

南瓜|Pumpkin
...XX...
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.

枫糖罐|Syrup jar
..XXX..
..XXX..
.XXXXX.
XXXXXXX
XXXXXXX
XXXXXXX
.XXXXX.

篝火|Campfire
...X....
..XX.X..
..XXXX..
.XXXXXX.
.XXXXXX.
..XXXX..
XXXXXXXX
XX.XX.XX

果篮|Basket
..XXXX..
.XX..XX.
XX....XX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.
.XXXXXX.

松鼠|Squirrel
.....XX.
X.X.XXXX
XXX.XXXX
XXXXXXXX
XXX.XXXX
.XXXXXX.
.XXXXXX.
XXXXXXX.

木屋|Cabin
...XX.X.
..XXXXX.
.XXXXXX.
XXXXXXXX
XXXXXXXX
.XXXXXX.
.XX..XX.
.XX..XX.

热气球|Hot-air balloon
..XXXX..
.XXXXXX.
XXXXXXXX
XXXXXXXX
.XXXXXX.
..XXXX..
..X..X..
..XXXX..
..XXXX..

风车|Windmill
X..XX..X
XX.XX.XX
.XXXXXX.
..XXXX..
.XXXXXX.
XXXXXXXX
X.XXXX.X
.XXXXXX.
.XXXXXX.

大枫叶|Maple leaf
...XX...
.X.XX.X.
XXXXXXXX
XXXXXXXX
.XXXXXX.
XXXXXXXX
.XXXXXX.
...XX...
...XX...
`),
10:draw(`
手套|Mitten
.XXXX..
XXXXXX.
XXXXXX.
XXXXXXX
XXXXXXX
.XXXX..
.XXXX..

礼物|Gift
.XX.XX.
..XXX..
XXXXXXX
XXXXXXX
.XXXXX.
.XXXXX.
.XXXXX.

铃铛|Bell
...XX...
..XXXX..
.XXXXXX.
.XXXXXX.
.XXXXXX.
XXXXXXXX
...XX...

雪人|Snowman
..XXXX..
.XXXXXX.
..XXXX..
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.

拐杖糖|Candy cane
..XXXX..
.XXXXXX.
XXXXXXXX
XXX..XXX
XX...XXX
.....XXX
.....XXX
.....XXX
.....XXX

雪屋|Igloo
...XXX..
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
XXX..XXX
XXX..XXX

企鹅|Penguin
..XXXX..
.XXXXXX.
.XXXXXX.
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.
.XXXXXX.
XXX..XXX

雪橇|Sled
......XX
XX....XX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XX..XX.
XXXXXXXX
.XXXXXXX

圣诞树|Fir tree
...XX...
..XXXX..
.XXXXXX.
..XXXX..
.XXXXXX.
XXXXXXXX
.XXXXXX.
XXXXXXXX
...XX...

大雪花|Snowflake
X..XX..X
.X.XX.X.
..XXXX..
XXXXXXXX
XXXXXXXX
XXXXXXXX
..XXXX..
.X.XX.X.
X..XX..X
`),
11:draw(`
小星星|Little star
...X...
..XXX..
XXXXXXX
XXXXXXX
.XXXXX.
XXX.XXX
X.....X

月牙|Crescent
..XXXX.
.XXXX..
XXXX...
XXXX...
XXXX...
.XXXXX.
..XXXX.

星星罐|Jar of stars
..XXXX..
.XXXXXX.
..XXXX..
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.

火箭|Rocket
...XX...
..XXXX..
..XXXX..
..XXXX..
.XXXXXX.
XXXXXXXX
XXXXXXXX
XX.XX.XX
...XX...

故事书|Storybook
XXX..XXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
XXXXXXXX
.XXXXXX.

流星|Shooting star
X....X..
.X..XXX.
..XXXXXX
X..XXXXX
.XXXXXX.
..XXXXXX
X.XXX.XX
.X......

睡帽|Nightcap
..XXX...
.XXXXXX.
.XXXXXXX
XXXXX.XX
XXXXXX..
XXXXXXX.
XXXXXXXX
XXXXXXXX

星球|Planet
..XXXX..
.XXXXXX.
.XXXXXXX
XXXXXXXX
XXXXXXXX
XXXXXXX.
.XXXXXX.
..XXXX..

望远镜|Telescope
......XX
...XXXXX
XXXXXXXX
XXXXXXX.
XXXXX...
...XX...
..XXXX..
.XXXXXX.
XX.XX.XX

月亮上的猫|Cat on the moon
..X..X..
..XXXX..
..XXXXXX
XXXXXXXX
XXXXXXXX
XXXX..XX
XXXXXXXX
.XXXXXX.
..XXXX..
`)}
