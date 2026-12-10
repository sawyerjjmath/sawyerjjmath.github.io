/* Hard question bank, v4. Original wording and numbers throughout; the difficulty is pitched above
   trading-interview standard. Every answer here is checked by tests/oa-bank-check.mjs. */
window.buildHardBank=function(){
 const C=(n,k)=>{let v=1;for(let i=1;i<=k;i++)v=v*(n-i+1)/i;return Math.round(v)};
 const pct=x=>`${(x*100).toFixed(1)}%`;

 /* ---------- 01 Probability Lab: 30 hand-written problems ---------- */
 const P=[
  ['A fair die is rolled until two consecutive sixes appear. What is the expected number of rolls?','42',['36','30','12'],'Let E be the wait from scratch and E6 the wait after a lone six. E=1+(1/6)E6+(5/6)E and E6=1+(5/6)E. Solving gives E=42.'],
  ['A fair coin is flipped until the pattern HTH first appears. What is the expected number of flips?','10',['8','6','14'],'HTH overlaps itself (the final H can start a new HTH), so the wait is 2³+2¹=10, longer than the 8 for a non-overlapping pattern such as HHT.'],
  ['Two players watch a fair coin. One wins if THH appears first, the other if HHH appears first. What is P(THH appears first)?','7/8',['1/2','3/4','2/3'],'HHH wins only if the first three flips are HHH (1/8). Any tail before that means a THH must complete before HHH can.'],
  ['A unit stick is broken at two independent uniform points. What is the expected length of the longest piece?','11/18',['2/3','1/2','7/12'],'For n pieces, E[longest]=(1/n)(1+1/2+⋯+1/n). With n=3: (1/3)(11/6)=11/18.'],
  ['X and Y are independent Uniform(0,1). What is P(XY < 1/2)?','0.847',['0.750','0.693','0.807'],'P(XY≥1/2)=∫ from 1/2 to 1 of (1−1/(2x))dx=1/2−(ln 2)/2. So P(XY<1/2)=1/2+(ln 2)/2≈0.847.'],
  ['A bug starts at a corner of a cube and walks along edges, choosing uniformly among the three edges at each corner. Expected steps to reach the opposite corner?','10',['7','8','12'],'Track distance d∈{0,1,2,3}. E0=1+E1, E1=1+E0/3+2E2/3, E2=1+2E1/3. Solving gives E0=10.'],
  ['You start with $3 and bet $1 on fair coin flips until you have $0 or $10. What is the expected number of flips?','21',['30','7','15'],'For a fair walk absorbed at 0 and N, the expected duration from k is k(N−k)=3×7=21.'],
  ['What is the expected number of cycles in a uniformly random permutation of 6 elements?','49/20',['137/60','2','5/2'],'The expected cycle count is the harmonic number H₆=1+1/2+⋯+1/6=49/20.'],
  ['Cards are turned from a shuffled 52-card deck until both red aces have appeared. What is the expected number of cards turned?','35.33',['26.50','39.75','34.67'],'The later of two specific cards among 52 positions has mean 2(52+1)/3=106/3≈35.33.'],
  ['You roll a die and may reroll up to two more times, keeping the last roll. You are paid the face value. What is the game worth with optimal play?','14/3',['17/4','5','4'],'With one roll left the value is 3.5. With two, keep 4–6: value 4.25. With three, keep 5–6: (5+6)/6+(4/6)(4.25)=14/3.'],
  ['You roll a die and are paid its face value in dollars, or you may pay $1 to reroll, as many times as you like. What is the game worth with optimal play?','$4.00',['$3.50','$4.25','$3.80'],'With a keep-threshold t, V=(sum of kept faces/6−P(reroll))/P(keep). Thresholds 3 and 4 both give V=4; every other threshold is worse.'],
  ['A disease has 1% prevalence. A test has 95% sensitivity and 90% specificity. A patient tests positive on two independent tests. What is P(disease)?','0.477',['0.088','0.950','0.310'],'Likelihood ratio per positive is 0.95/0.10=9.5. Odds become (1/99)×9.5²=0.912, so P≈0.912/1.912≈0.477.'],
  ['A family has two children, and at least one of them is a boy born on a Tuesday. Assuming independence and uniformity, what is P(both are boys)?','13/27',['1/3','1/2','7/15'],'Of the 27 equally likely (sex, day) pairs with a Tuesday boy, 13 have two boys.'],
  ['A coin lands heads with probability 1/3. You simulate a fair coin by flipping in pairs, using HT or TH and discarding HH and TT. Expected flips per fair bit?','9/2',['4','3','27/8'],'Each pair succeeds with probability 2pq=4/9, so the expected number of pairs is 9/4 and of flips 9/2.'],
  ['A fair coin is flipped until four consecutive heads appear. What is the expected number of flips?','30',['16','32','14'],'For k heads in a row, the expected wait is 2^(k+1)−2=30.'],
  ['Five points are chosen uniformly on a circle. What is P(all five lie on some semicircle)?','5/16',['1/2','1/4','3/8'],'For n points the probability is n/2^(n−1)=5/16.'],
  ['Independent Uniform(0,1) numbers are added until the running total exceeds 1/2. What is the expected number of draws?','≈1.649',['2','≈2.718','3/2'],'P(N>n)=P(sum of n uniforms ≤x)=xⁿ/n!, so E[N]=Σxⁿ/n!=e^x=e^(1/2)≈1.649.'],
  ['100 passengers board a 100-seat plane in order. The first sits in a random seat; each later passenger takes their own seat if free, otherwise a random free seat. What is P(passenger 99 gets their own seat)?','2/3',['1/2','99/100','3/4'],'For passenger k≥2 the answer is (n−k+1)/(n−k+2). With n=100, k=99: 2/3.'],
  ['In a random permutation of 1–10, a position is a local maximum if its value exceeds every neighbour. Expected number of local maxima?','11/3',['10/3','3','4'],'Each of the 8 interior positions is a maximum with probability 1/3; each end with probability 1/2. Total 8/3+1=11/3.'],
  ['Six cards, three red and three black, are shuffled and turned one at a time. You win $1 per red and lose $1 per black, and may stop at any moment. Value with optimal stopping?','$0.85',['$0.00','$1.00','$0.75'],'Backward induction on (reds left, blacks left), stopping whenever continuing has negative value, gives exactly 17/20.'],
  ['A coin lands heads with probability 2/3. Expected flips until the number of heads first exceeds the number of tails by 2?','6',['4','3','9'],'The walk drifts +1/3 per flip. By Wald’s identity, the expected time to reach +2 is 2/(1/3)=6.'],
  ['B and C are independent Uniform(0,1). What is P(x² + Bx + C = 0 has real roots)?','1/12',['1/4','1/6','1/3'],'Real roots need B²≥4C. P=∫₀¹ (b²/4) db=1/12.'],
  ['Two dice are rolled repeatedly. What is P(a sum of 8 appears before the second sum of 7)?','85/121',['5/11','25/121','10/11'],'Only 7s and 8s matter: P(8 first)=5/11. So P=5/11+(6/11)(5/11)=85/121.'],
  ['Three fair dice are rolled. What is the expected value of the smallest?','49/24',['7/4','2','9/4'],'E[min]=Σ P(min≥k)=Σ ((7−k)/6)³ for k=1..6=441/216=49/24.'],
  ['Craps: on the first roll 7 or 11 wins, 2, 3 or 12 loses; any other sum becomes the point, which must repeat before a 7. What is P(win)?','0.493',['0.500','0.471','0.507'],'8/36 plus Σ P(point)·P(point before 7) over points 4,5,6,8,9,10 gives 244/495≈0.493.'],
  ['Thirty people with independent, uniform birthdays over 365 days. Approximately what is P(at least two share a birthday)?','70.6%',['50.7%','8.2%','63.2%'],'1−∏(365−i)/365 for i=0..29≈0.706.'],
  ['A six-chamber revolver holds two bullets in adjacent chambers. The cylinder is spun and the first trigger pull is empty. What is P(the next pull is also empty) without spinning again?','3/4',['2/3','1/2','4/5'],'The first pull was one of 4 empty chambers; exactly 3 of them are followed by another empty chamber.'],
  ['A token starts at 12 on a clock face and moves one hour clockwise or anticlockwise at random each step. What is P(6 is the last number to be visited)?','1/11',['1/12','1/6','1/2'],'Every number other than 12 is equally likely to be the last one visited, so each has probability 1/11.'],
  ['Six fair dice are rolled. What is the expected number of distinct faces showing?','≈3.99',['4.50','6','3.50'],'By linearity, 6×P(a given face appears)=6(1−(5/6)⁶)≈3.99.'],
  ['Three random variables have the same pairwise correlation ρ. What is the smallest possible ρ?','−1/2',['−1','−1/3','0'],'The correlation matrix has eigenvalues 1+2ρ and 1−ρ (twice). It must be positive semidefinite, so 1+2ρ≥0 and ρ≥−1/2.']
 ];
 const odds=()=>shuffle(P.map(([q,a,w,why])=>mc(q,a,w,why)));

 /* ---------- 02 Sequence Workshop: 30 next-term problems ---------- */
 const S=[
  [[1,2,4,8,16,31],57,[32,62,48],'Maximum regions formed by chords joining n points on a circle: 1+C(n,2)+C(n,4). It breaks the doubling at the sixth term.'],
  [[3,7,31,211,2311],30031,[23101,25421,30029],'Primorials plus one: 2+1, 6+1, 30+1, 210+1, 2310+1, then 30030+1.'],
  [[1,2,6,12,60,60,420,840],2520,[1680,5040,1260],'Least common multiple of 1 through n. The ninth term adds the factor 3 again: lcm(1..9)=2520.'],
  [[1,4,9,61,52,63,94,46],18,[81,19,64],'Squares written backwards: 16→61, 25→52, …, 64→46, so 81→18.'],
  [[10,11,12,13,14,15,16,17,20,22],24,[23,30,31],'The number sixteen written in base 16, 15, 14, …; the next term is sixteen in base 6.'],
  [[2,4,16,37,58,89,145,42],20,[4,16,29],'Each term is the sum of the squares of the digits of the previous one: 4²+2²=20.'],
  [[1,2,5,14,42,132],429,[396,462,430],'Catalan numbers: C(2n,n)/(n+1).'],
  [[1,2,5,15,52,203],877,[609,812,876],'Bell numbers, the number of ways to partition a set of n elements.'],
  [[1,3,4,7,6,12,8,15,13],18,[16,14,20],'Sum of the divisors of n: σ(10)=1+2+5+10=18.'],
  [[1,1,2,3,6,7,10,11,14],19,[15,17,13],'The nth prime minus n: the tenth prime is 29, and 29−10=19.'],
  [[2,1,3,4,2,9,8,3,27,16,4],81,[5,32,64],'Triples (2^k, k, 3^k) for k=1,2,3,…; the next term is 3⁴.'],
  [[1,2,4,7,28,33,198],205,[1386,204,199],'Alternately add and multiply by 1, 2, 3, 4, …: +1, ×2, +3, ×4, +5, ×6, then +7.'],
  [[1,2,3,5,7,10,13,17,21,26],31,[30,32,27],'Differences 1,1,2,2,3,3,4,4,5, so the next difference is 5.'],
  [[4,6,9,10,14,15,21,22],25,[24,26,23],'Semiprimes, the products of exactly two primes: 5×5=25 is next.'],
  [[1,4,18,96,600],4320,[3600,4200,720],'n·n!: 6×720=4320.'],
  [[1,1,2,4,7,13,24,44],81,[68,75,88],'Tribonacci: each term is the sum of the previous three.'],
  [[2,3,10,15,26,35],50,[48,37,49],'n²+1 for odd n and n²−1 for even n; the seventh term is 7²+1.'],
  [[1,3,8,21,55,144],377,[233,365,376],'Every second Fibonacci number; equivalently aₙ=3aₙ₋₁−aₙ₋₂.'],
  [[4,6,8,12,14,18,20,24],30,[26,28,25],'Odd primes plus one: 3, 5, 7, 11, 13, 17, 19, 23, then 29.'],
  [[1,3,2,6,5,15,14,42],41,[126,43,40],'Alternately ×3 and −1.'],
  [[0,2,21,232,3005],45936,[45216,46656,39936],'nⁿ−n!: 6⁶−720=45936.'],
  [[1,11,21,1211,111221],312211,[1112221,122211,311221],'Look-and-say: read the previous term aloud. 111221 is three 1s, two 2s, one 1.'],
  [[2,12,36,80,150],252,[240,222,294],'n²(n+1): 36×7=252.'],
  [[1,2,2,3,2,4,2,4,3,4,2],6,[4,3,5],'Number of divisors of n; 12 has six divisors.'],
  [[2,4,7,12,19,30,43],60,[56,58,62],'Differences are the primes 2, 3, 5, 7, 11, 13, then 17.'],
  [[2,3,5,14,69],965,[966,955,828],'Each term is the product of the previous two, minus one: 14×69−1=965.'],
  [[1,64,3,32,6,16,10,8,15],4,[21,2,5],'Interleaved: triangular numbers in odd positions, halving from 64 in even positions.'],
  [[2,5,10,17,28,41,58,77],100,[98,96,101],'Running sums of the primes: 77+23=100.'],
  [[0,1,2,5,12,29,70],169,[140,99,168],'Pell numbers: aₙ=2aₙ₋₁+aₙ₋₂.'],
  [[1,2,4,8,16,22,26,38,62],74,[72,76,86],'Add the product of the nonzero digits: 62+6×2=74.']
 ];
 const logic=()=>shuffle(S.map(([terms,n,w,why])=>mc(`Find the next term: ${terms.join(', ')}, …`,n,w,why)));

 /* ---------- 03 Evidence Ranking: strange quantities, ranked by estimate alone ----------
    Values are exact (computed offline); neighbours are deliberately close. */
 const RK=[
  ['Rank these numbers from largest to smallest.',[['2¹⁰⁰',30.10299957,'≈10^30.1030'],['3⁶³',30.05863905,'≈10^30.0586'],['5⁴³',30.05571019,'≈10^30.0557'],['10³⁰',30,'=10^30']]],
  ['Rank these numbers from largest to smallest.',[['2⁵²⁵',158.0407477,'≈10^158.041'],['10¹⁵⁸',158,'=10^158'],['100!',157.9700037,'≈10^157.9700'],['25 × (100/e)¹⁰⁰',157.9684918,'≈10^157.9685']]],
  ['Rank these numbers from largest to smallest.',[['ln 1800',7.495541944],['1 + 1/2 + 1/3 + ⋯ + 1/1000',7.485470861],['√56',7.483314774],['e²',7.389056099]]],
  ['Rank these probabilities from largest to smallest.',[['P(at least one six in 4 rolls of a die)',0.5177469136],['P(two of 23 people share a birthday)',0.5072972343],['P(at least one double six in 24 rolls of two dice)',0.4914038761],['P(at least 53 heads in 100 fair flips)',0.3086497068]]],
  ['Rank these expected values from largest to smallest.',[['E[die rolls until the running total is at least 50]',14.76190478],['E[die rolls until all six faces have appeared]',14.7],['E[Uniform(0,1) draws until the running sum exceeds 7]',14.66666678],['E[fair coin flips until three heads in a row]',14]]],
  ['Rank these numbers from largest to smallest.',[['π/4',0.7853981634],['∫₀¹ xˣ dx',0.7834305107],['e^(−1/4)',0.7788007831],['√0.6',0.7745966692]]],
  ['Rank these numbers from largest to smallest.',[['1.01¹⁰¹',2.731861968],['e',2.718281828],['1.001¹⁰⁰⁰',2.716923932],['1.01¹⁰⁰',2.704813829]]],
  ['Rank these numbers from largest to smallest (angles in radians unless marked).',[['ln 4',1.386294361],['sin 1 + cos 1',1.381773291],['√1.9',1.378404875],['tan 54°',1.37638192]]],
  ['Rank these numbers from largest to smallest.',[['3^17.2',160873896.6],['12!/3',159667200],['2³⁰/√(15π)',156415326],['C(30, 15)',155117520]]],
  ['Rank these five-card poker probabilities from largest to smallest.',[['P(no two cards share a rank)',0.501177394],['P(exactly one pair)',0.4225690276],['P(at least one ace)',0.3411580017],['P(all four suits appear)',0.2637454982]]],
  ['S₁₀₀ is the position of a ±1 fair random walk after 100 steps. Rank from largest to smallest.',[['8',8],['√(200/π)',7.978845608],['ln 2900',7.972466016],['E|S₁₀₀|',7.958923739]]],
  ['Rank these numbers from largest to smallest.',[['ln 3.33',1.202972304],['10^0.08',1.202264435],['1 + 1/2³ + 1/3³ + 1/4³ + ⋯',1.202056903],['1.2',1.2]]],
  ['Rank these numbers from largest to smallest. γ is the Euler–Mascheroni constant.',[['6/π² − 0.46',0.1479271019],['e^(−γ) / ln 50',0.1435215189],['1/7',0.1428571429],['∏ over primes p ≤ 50 of (1 − 1/p)',0.1387040926]]],
  ['Rank these expected values from largest to smallest.',[['E[die rolls until the running total is at least 600]',171.9047619],['E[draws to collect all 40 equally likely coupons]',171.1417216],['E[fair coin flips until the pattern HTHTHTH appears]',170],['E[moves for a randomly moving knight to return to its starting corner]',168]]],
  ['Two points are chosen uniformly in a unit square, unless stated otherwise. Rank from largest to smallest.',[['E[distance between the two points]',0.5214054332],['√0.27',0.5196152423],['E[max − min of three Uniform(0,1) draws]',0.5],['P(the two points are within distance 1/2)',0.4833148301]]],
  ['Rank these expected values from largest to smallest.',[['E[longest run of heads in 50 fair flips]',5.006841894],['E[number of cycles in a random permutation of 60]',4.679870413],['E[longest increasing subsequence of a random permutation of 10]',4.334960593],['E[die rolls until some face repeats]',3.774691358]]],
  ['Rank these numbers from largest to smallest.',[['1 − 1/e',0.6321205588],['(√5 − 1)/2',0.6180339887],['P(two random integers from 1–1000 are coprime)',0.608383],['0.6',0.6]]],
  ['Sorting 10 distinct items in random order. Rank from largest to smallest.',[['Worst-case comparisons for top-down merge sort',25],['Expected comparisons for randomized quicksort',24.43730159],['Expected number of inverted pairs',22.5],['log₂(10!)',21.79106111]]],
  ['Rank these probabilities from largest to smallest.',[['P(five dice all show different faces)',0.0925925926],['1/13',0.0769230769],['P(the sum of ten dice is exactly 35)',0.072692806],['P(a 13-card bridge hand is void in some suit)',0.0510655209]]],
  ['Rank these numbers from largest to smallest.',[['e^π',23.14069263],['23.14',23.14],['22.46',22.46],['π^e',22.45915772]]]
 ];
 const fmtv=v=>Math.abs(v)>=1e5?Math.round(v).toLocaleString('en-US'):Number(v.toPrecision(10)).toString();
 function ranking(){return shuffle(RK.map(([prompt,list])=>{const items=shuffle(list.map(([label,p,show])=>({label,p,show}))),sorted=[...items].sort((a,b)=>b.p-a.p);
  return {prompt,items,answer:sorted.map(x=>x.label),why:sorted.map(x=>`${x.label} ${x.show||'≈ '+fmtv(x.p)}`).join(' > ')}}))}

 /* ---------- 04 Uncertainty Bounds: quantities nobody can compute in time ---------- */
 const BD=[
  ['How many primes are there below 1,000,000?',78498,'primes','Exactly 78,498. x/ln x gives about 72,382; x/(ln x − 1) gives about 78,030.'],
  ['How many digits does 1000! have?',2568,'digits','log₁₀(1000!) ≈ 2567.6 by Stirling, so 2,568 digits.'],
  ['Estimate ∫₀¹ xˣ dx.',0.7834305107,'value','It equals Σ (−1)^(n+1) n^(−n) = 1 − 1/4 + 1/27 − 1/256 + ⋯ ≈ 0.78343.'],
  ['Two integers are drawn independently and uniformly from 1 to 1000. Estimate P(they share no common factor greater than 1).',0.608383,'probability','Exactly 0.608383; the limit is 6/π² ≈ 0.6079.'],
  ['What is the 1000th prime?',7919,'value','The 1000th prime is 7,919; n(ln n + ln ln n − 1) ≈ 7,840.'],
  ['Estimate the expected maximum of 100 independent standard normal variables.',2.507593636,'value','Integrating x·100φ(x)Φ(x)⁹⁹ gives ≈ 2.5076. √(2 ln 100) ≈ 3.03 overshoots badly.'],
  ['In how many ways can 100 be written as a sum of positive integers, ignoring order?',190569292,'partitions','p(100) = 190,569,292. Hardy–Ramanujan: e^(π√(2n/3))/(4n√3) ≈ 1.99 × 10⁸.'],
  ['Estimate the product of (1 − 1/p) over all primes p ≤ 100.',0.1203172905,'value','≈ 0.12032. Mertens: e^(−γ)/ln 100 ≈ 0.1219.'],
  ['Estimate e^π − π^e.',0.6815349144,'value','23.14069 − 22.45916 ≈ 0.68153.'],
  ['A fair coin is flipped 1000 times. Estimate the expected length of the longest run of heads.',9.300056992,'flips','Exact dynamic programming gives ≈ 9.300. The rule of thumb log₂(n/2) gives about 8.97.'],
  ['How many integers from 1 to 1,000,000 can be written as a sum of two squares of non-negative integers?',216341,'integers','Exactly 216,341. Landau–Ramanujan: 0.7642·N/√(ln N) ≈ 205,600.'],
  ['Each entry of a 4×4 matrix is independently +1 or −1 with equal probability. Estimate P(the matrix is singular).',0.66015625,'probability','Exhaustive enumeration of all 65,536 matrices: 43,264 are singular, so P = 0.66016. Small ±1 matrices are mostly singular.'],
  ['A token walks on a 10×10 grid, moving to a uniformly random neighbouring cell each step. Estimate the expected number of steps to go from one corner to the opposite corner.',542.1005217,'steps','Solving the 100-state hitting-time system gives ≈ 542.1.'],
  ['Estimate the product (1 + 1/1²)(1 + 1/2²)(1 + 1/3²)⋯(1 + 1/100²).',3.639682295,'value','≈ 3.63968. The infinite product is sinh(π)/π ≈ 3.67608, and the tail beyond 100 contributes a factor of about e^(1/100).'],
  ['A fair coin is flipped until every one of the 16 possible four-flip patterns has appeared as a consecutive block. Estimate the expected number of flips.',58.63287788,'flips','An exact Markov chain over (patterns seen, last three flips) gives ≈ 58.633. Sixteen patterns at about 3.38 coupons per pattern undershoots, because overlapping windows are correlated.']
 ];
 const intervals=()=>shuffle(BD.map(([prompt,value,unit,why])=>({prompt,value,unit,why:`True value ≈ ${fmtv(value)}. ${why}`})));

 /* ---------- 05 Basket Markets: hedged routes with a short leg ---------- */
 function books(){
  const out=[],ri=(a,b)=>a+Math.floor(R()*(b-a+1));
  const routes=q=>{const b=k=>q[k][0],a=k=>q[k][1];return[
   ['Buy X; sell 2A and B',2*b('A')+b('B')-a('X')],
   ['Sell X; buy 2A and B',b('X')-2*a('A')-a('B')],
   ['Buy Y; sell B, buy C',b('B')-a('C')-a('Y')],
   ['Sell Y; buy B, sell C',b('Y')-a('B')+b('C')],
   ['Buy X, sell Y; sell 2A and C',2*b('A')+b('C')-a('X')+b('Y')],
   ['Sell X, buy Y; buy 2A and C',b('X')-a('Y')-2*a('A')-a('C')],
   ['Buy Z; sell A, C and D',b('A')+b('C')+b('D')-a('Z')],
   ['Sell Z; buy A, C and D',b('Z')-a('A')-a('C')-a('D')],
   ['Sell X, buy Y, buy Z; sell A, buy D',b('X')-a('Y')-a('Z')-a('A')+b('D')],
   ['Buy X, sell Y, sell Z; buy A, sell D',b('Z')+b('Y')-a('X')+b('A')-a('D')]
  ]};
  const mid=q=>Object.fromEntries(Object.entries(q).map(([k,[b,a]])=>[k,(b+a)/2]));
  let guard=0;
  while(out.length<20&&guard++<5000){
   const f={A:ri(20,60),B:ri(30,70),C:ri(10,30),D:ri(15,50)};
   f.X=2*f.A+f.B;f.Y=f.B-f.C;f.Z=f.A+f.C+f.D;
   const q={};for(const k of 'ABCD'){const s=ri(1,2);q[k]=[f[k]-s,f[k]+s]}
   for(const k of 'XYZ'){const s=ri(2,4),m=ri(-9,9);q[k]=[f[k]+m-s,f[k]+m+s]}
   if(Object.values(q).some(([b])=>b<=0))continue;
   const all=routes(q),pick=shuffle(all).slice(0,4),prof=pick.map(x=>x[1]),best=Math.max(...prof);
   const noneCase=out.length%5===3,m=mid(q),mispriced=Math.abs(m.X-2*m.A-m.B)+Math.abs(m.Y-m.B+m.C)+Math.abs(m.Z-m.A-m.C-m.D);
   if(noneCase){if(best>0||best<-4||mispriced<6)continue}
   else{const sorted=[...prof].sort((a,b)=>b-a);if(best<1||best>6||sorted[0]===sorted[1]||sorted[1]<-6)continue}
   const labels=[...pick.map(x=>x[0]),'No profitable trade'],options=shuffle(labels),correct=best>0?pick[prof.indexOf(best)][0]:'No profitable trade';
   out.push({prompt:'X = 2A + B. Y = B − C (long B, short C). Z = A + C + D. Each route below is fully hedged. Which locks in the largest profit per unit?',options,answer:options.indexOf(correct),
    why:`Locked-in profit, buying at the ask and selling at the bid: ${pick.map(x=>`${x[0]} → ${x[1]}`).join('; ')}. ${best>0?`Best: ${best}.`:'Every route loses money after crossing the spread.'}`,
    book:['A','B','C','D','X','Y','Z'].map(k=>[k,...q[k]])});
  }
  return out;
 }

 return {odds:odds(),logic:logic(),likelihood:ranking(),intervals:intervals(),books:books()};
};
