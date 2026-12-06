/* 单人测试按每个选项对应的维度权重计分，选项字母不参与计算。
   每个维度以其题目可得区间归一化；恋爱人格另外比较六维原型。 */
const PERSONALITY_PROFILES=[[1,.65,.35,.5,.65,.55],[.15,.45,.6,.6,.4,.65],[.6,.95,.3,.7,.5,.8],[.55,.35,1,.4,.45,.5],[.65,.65,.55,.85,1,.45],[.55,.65,.5,.4,.35,1]];
const RESULTS={
personality:[
['热烈直球型','喜欢这件事，你愿意让它有回音。','你更愿意主动开启联系，把好感落在具体邀请和清晰表达里。','表达清楚、行动有温度、愿意创造机会','节奏快时可能忽略对方的准备时间、回应较慢时容易急于推进','下一次邀约时，说出期待，也补一句：你可以按自己的节奏考虑。'],
['慢热观察型','你的心动，常在熟悉之后才有名字。','你习惯通过稳定的小事判断相处是否舒服，信任往往比热烈更早抵达。','细心观察、珍惜信任、不轻易许诺','沉默可能被理解为没有兴趣、等待时容易错过表达窗口','选一件最近觉得舒服的小事告诉对方，让观察也有可见的回应。'],
['温柔陪伴型','爱意藏在一句：我在这里。','你偏爱日常里的相伴，能从小小的回应中感受到关系的温度。','在意感受、愿意陪伴、善于积累日常默契','陪伴可能挤占自己的休息、容易把对方的情绪也揽在身上','本周安排一次有起止时间的专心陪伴，也提前留好自己的休息时段。'],
['自由同行型','靠近彼此，也留住自己的风景。','你希望关系中有连接，也有独立探索的余地。分享体验比随时同步更有吸引力。','尊重空间、保持好奇、拥有自己的生活','空间需求可能被误读为疏远、默认彼此都不需要报备','明确说明独处对你的意义，并约定下一次专心相处的时间。'],
['浪漫共鸣型','你想被喜欢，也想被读懂。','你容易注意到语言、气氛与细节，希望两个人不只一起生活，还能分享内心的回声。','善于发现细节、珍惜精神交流、愿意创造仪式','可能把未被理解等同于不被在意、日常平淡时容易失落','把一个浪漫期待说成具体行动，例如本周一起听一张专辑并各选一句歌词。'],
['安稳经营型','心动是开场，日常是你的长情。','你愿意用可靠的安排和持续的行动，让相处变得可以依赖。','重视承诺、愿意协调安排、能把心意落地','计划可能压缩即兴空间、容易用解决问题替代表达关心','下次讨论安排前，先问一句：你现在最希望我怎样陪你？']
],
attraction:[
['主动热情型','你愿意接住靠近，让主动有了落点。','你对邀约和交流的积极回应，可能让愿意主动的人更容易继续靠近。','聚会散场后自然续聊，或很快约出第二次见面。','对方推进较快时，你未必已经想好关系的节奏。','观察对方能否接纳你的一次放慢或拒绝，而不只看邀约有多热烈。'],
['温柔细腻型','认真听见，是你发出的温柔信号。','你会记住感受并认真回应，可能让重视细节的人觉得被看见。','对方分享一段小小的委屈，你愿意慢慢听完。','双方都很在意感受时，可能不好意思直接说不。','试着共同讨论一个小分歧，看看彼此能否清楚表达不同意见。'],
['独立自主型','你的边界，也是一种邀请。','你尊重彼此的时间和生活，可能让珍惜自主空间的人更容易放松。','各自参加活动后，交换新见闻，不必持续在线。','双方都不主动说明期待时，连接可能逐渐变少。','确认独处之后如何重新连接，看看双方对联系频率是否舒服。'],
['稳重务实型','小事有回应，心意就有了重量。','你关心实际需要，也愿意把安排落实，可能吸引注重可靠行动的人。','一起解决路线、行程或生活中的具体难题。','相处可能变成高效协作，却忘记表达喜欢。','除了看对方能否办成事，也看你们能否谈感受、接受偶尔的脆弱。'],
['浪漫表达型','你会接住生活里的那一点诗意。','你愿意回应歌曲、故事与小惊喜，可能让爱表达浪漫的人找到共振。','交换一首歌，聊起一个只有两个人记得的瞬间。','惊喜的强度可能掩盖了日常相处中的差异。','把一次约会安排得普通一些，观察没有仪式加持时是否仍然舒服。'],
['慢热谨慎型','你给熟悉留时间，也给心动留余地。','你不过度催促，愿意逐步建立信任，可能让谨慎的人更敢表达真实想法。','在反复见面的共同活动里，慢慢聊起个人故事。','双方可能一直保持礼貌，很难确认是否有进一步的意愿。','用一次明确但可拒绝的单独邀约，看看彼此是否都愿意迈出下一步。']
],
blindspot:[
['需求不说，期待对方猜','你想被理解，也担心说出口会让心意失去分量。','约会地点不喜欢却说都行，之后因为没被察觉而失落。','被主动看见、被放在心上的需要。','对方可能以为你确实满意；这不代表你的需要不重要。','把“你应该懂”改成“我希望……”、每次只表达一个具体请求、作出约定后，再确认双方是否舒服'],
['过度付出，忽略自己的边界','你愿意照顾关系，也需要给自己留一个位置。','自己很累仍答应帮忙，为配合对方反复调整个人安排，慢慢积累委屈。','保持连接、被需要和不让对方失望的需要。','对方可能以为你有余力，没看见你付出的成本。','答应前先给自己十分钟评估精力、说明能做多少与何时能做、每周保留一段不被临时任务占用的时间'],
['容易反复确认对方的心意','不确定的时候，你很想知道连接还在。','回复变少或关系未明时，反复回看消息、追问感情是否变化。','得到清晰回应和稳定连接的需要。','对方可能把确认听成质疑；对方是否清晰回应也影响你的感受。','区分观察到的事实与脑中的推测、约一次专心谈期待的时间、把确认变成一个可执行的联系约定'],
['发生冲突时习惯回避','你想让气氛安全，却可能把问题留在原地。','话题一紧张就沉默，之后也难以找到重新开口的时机。','避免受伤、获得整理情绪的时间。','对方可能把暂停理解成不在乎，而你其实还没准备好。','暂停时说明原因和预计时长、约定具体的重谈时间、重谈时从一个事件和一个感受开始'],
['过度理想化，忽略现实差异','你珍惜心动，也可以让真实的人慢慢进入画面。','一次浪漫约会后想好许多未来，却暂时跳过生活习惯的差别。','拥有美好连接、相信未来的需要。','对方可能觉得自己需要演成某个样子，实际差异也可能迟迟没被讨论。','分别写下喜欢的事实与自己的想象、讨论一个具体生活习惯差异、在普通日常里继续观察而不急着承诺'],
['习惯讲道理，遗漏情绪回应','你想帮忙解决问题，有时对方先需要被接住。','对方讲委屈时，你很快分析原因、指出可以改进的地方。','让事情变好、找到原因并获得解决办法的需要。','对方可能觉得情绪被略过，虽然你的出发点是帮助。','先用一句话确认听到的感受、问对方想被倾听还是一起找办法、给建议前先征求同意']
],
script:[
['从朋友慢慢靠近','原来那些普通的见面，早已悄悄写进爱情。','熟悉、耐心、信任','傍晚，你们从常去的店里走出来，聊起第一次见面时的小误会。路还是熟悉的路，只是这一次，彼此都不急着分别。你已经知道对方什么时候需要安静，也敢把自己的小愿望说出口。心动不是突然降临的烟火，而是在一次次守约、倾听和共同经历之后，渐渐有了名字。到了路口，你问下次要不要单独见面，对方认真回应。你们给喜欢一点清晰，也给关系一点时间。','把朋友式的陪伴与恋爱意愿分开说明；安排一次明确的约会，也允许对方坦诚回应。'],
['双向主动的热烈心动','你的喜欢有回应，下一次见面也有人期待。','主动、回应、坦诚','你刚结束手头的事，手机上就出现对方发来的新发现。你笑着回了一句：我也正想找你。周末的约会是两个人一起定的，有人选地点，也有人认真留出时间。见面时你不必反复揣测，可以直接说今天很想你，也能坦然说自己需要休息。热烈不靠追赶维持，而靠彼此一次次清晰的回应。散场前，你们商量好下一次相见，让心动有了可以落脚的日常。','主动邀请时留出拒绝和调整的空间；共同确认联系频率，让热情与真实精力一致。'],
['柴米油盐里的安稳陪伴','世界很忙，你们把普通日子过成可以安心回来的地方。','日常、可靠、陪伴','下班后，你们在菜摊前讨论今晚吃什么。有人想喝热汤，有人顺手记起家里的盐快用完了。回家后各忙一会儿，再坐下来慢慢吃饭。今天并没有特别的惊喜，但你可以说出疲惫，对方也能坦诚讲自己的难处。饭后一起收拾桌面，再出门走一小段路。你喜欢这种不必表演的亲近：安排能商量，辛苦有人看见，普通的一天也值得两个人认真度过。','把家务、预算和陪伴安排说具体；定期询问双方负担，并为日常留一点新鲜体验。'],
['一起探索世界的同行关系','目的地会变，而你们愿意一起出发。','好奇、体验、同行','你们在车站翻看地图，原定的路线临时有了变化。你提出去看看附近的小街，对方也说出自己的体力和预算。于是两个人重新商量，留出可以休息的下午。新的风景里，你们会有不同的偏好，也能轮流做决定。晚上回到住处，交换今天最喜欢的瞬间，你发现共同探索不只是在远方打卡。它也意味着愿意理解彼此如何看世界，在变化中保持商量，并记得照顾真实的需要。','出发前确认预算、体力和安全边界；轮流安排活动，把休息和分开行动也纳入计划。'],
['彼此理解的精神共鸣','有些话终于不用删掉，也能被认真听见。','理解、交流、共鸣','夜渐渐安静下来，你把最近反复想到的困惑说给对方听。对方没有急着给结论，而是问了一句，让你愿意再多讲一点。你们会因为一本书聊很久，也会对同一件事持有不同看法。不同并没有结束对话，反而让彼此更立体。等话题慢下来，你们一起倒杯水，确认明天的安排。你向往的理解既在深夜的语言里，也在白天那些认真回应、愿意调整的细小行动里。','先确认是否有精力深聊；允许分歧存在，把理解落实为一次具体支持，而非要求完全同意。'],
['各自成长、互相支持的长期关系','你有自己的远方，也有人愿意和你商量未来。','成长、支持、长期','周末的桌上摆着两份不同的计划。你想学一项新技能，对方也有正在投入的目标。你们认真听彼此讲进展，再商量这段时间怎样安排相处。有人需要安静准备，就提前说清；有人遇到挫折，也可以请求陪伴。到了傍晚，你们合上电脑一起散步，聊未来也聊今天。支持不是替对方选择，而是在变化发生时重新协商，让两个人都能保留自己的方向，也持续为共同生活留出位置。','定期交流各自目标和可提供的支持；共同确认时间与资源安排，不把牺牲当作支持的唯一证明。']
]};
const INDIVIDUAL_CLOSE_MARGIN = 0.08;
const BLINDSPOT_LOW_LIMIT = 1 / 3;
const SCORE_TOLERANCE = 1e-10;

function scoreIndividual(test, answers) {
  const dimensions = test.dims.map((label, dim) => ({dim, label, points: 0, maxPoints: 0}));
  const rows = test.questions.map((question, i) => {
    const selectedIndex = answers[i];
    if (!Number.isInteger(selectedIndex) || !question.options[selectedIndex]) {
      throw Error('请完成所有题目');
    }

    const optionScores = question.options.map(() => []);
    for (const dimension of dimensions) {
      const {dim, label} = dimension;
      const weights = question.options.map(option => option.weights?.[dim] ?? 0);
      const minimum = Math.min(...weights);
      const maxPoints = Math.max(...weights) - minimum;
      if (maxPoints === 0) continue;

      weights.forEach((weight, index) => {
        optionScores[index].push({dim, label, points: weight - minimum, maxPoints});
      });
      dimension.points += weights[selectedIndex] - minimum;
      dimension.maxPoints += maxPoints;
    }

    const options = question.options.map(({label}, index) => ({label, scores: optionScores[index]}));
    return {
      number: i + 1,
      question: question.text,
      selectedIndex,
      selectedLabel: options[selectedIndex].label,
      scores: optionScores[selectedIndex],
      options
    };
  });

  const dims = dimensions.map(dimension => {
    dimension.value = dimension.maxPoints ? dimension.points / dimension.maxPoints : 0;
    dimension.percent = Math.round(100 * dimension.value);
    return dimension.value;
  });
  const values = test.id === 'personality'
    ? PERSONALITY_PROFILES.map(profile => {
      const distance = profile.reduce((sum, value, dim) => sum + Math.abs(value - dims[dim]), 0);
      return 1 - distance / dims.length;
    })
    : dims;
  const order = values.map((v, i) => ({v, i, percent: Math.round(100 * v)}))
    .sort((a, b) => Math.abs(b.v - a.v) <= SCORE_TOLERANCE ? a.i - b.i : b.v - a.v);
  const bestScore = order[0].v;
  const tied = order.filter(entry => bestScore - entry.v <= SCORE_TOLERANCE);
  const close = order.filter(entry => bestScore - entry.v <= INDIVIDUAL_CLOSE_MARGIN + SCORE_TOLERANCE);
  const greatestDimension = Math.max(...dims);
  const spread = greatestDimension - Math.min(...dims);
  let status = 'clear';
  if (test.id === 'blindspot' && greatestDimension <= BLINDSPOT_LOW_LIMIT + SCORE_TOLERANCE) {
    status = 'low';
  } else if (spread <= INDIVIDUAL_CLOSE_MARGIN + SCORE_TOLERANCE) {
    status = 'balanced';
  } else if (tied.length > 1) {
    status = 'tied';
  } else if (close.length > 1) {
    status = 'close';
  }

  const contenders = (status === 'tied' ? tied : close).map(entry => entry.i);
  return {
    dims, dimensions, rows, order, status, contenders,
    index: order[0].i,
    secondary: status === 'close' || status === 'tied' ? contenders[1] : null
  };
}
const COUPLE_CATEGORY_SIMILARITY=.65;
const COUPLE_EXPECTATION_WEIGHT=1.5;
const COUPLE_IMPORTANT_GAP=2;
const COUPLE_MAX_GAP=3;
const coupleScore=similarity=>Math.round(similarity*100);
const orderedCoupleSimilarity=distance=>1-distance/COUPLE_MAX_GAP;
const COUPLE_RULES_TEXT=[
  '同一题选项完全相同，贴近度为 100，标为共同偏好。',
  `表达方式和修复方式等分类题没有档位，选项不同时统一计 ${coupleScore(COUPLE_CATEGORY_SIMILARITY)}。`,
  `其余题将 A、B、C、D 按题意排为 4 个档位，相隔 1、2、3 档时贴近度分别约为 ${[1,2,3].map(gap=>coupleScore(orderedCoupleSimilarity(gap))).join('、')}。`,
  `未来规划题相差至少 ${COUPLE_IMPORTANT_GAP} 档时标为重要期待差异，其他不同选项标为可协商差异。`,
  `未来规划题权重为 ${COUPLE_EXPECTATION_WEIGHT}，其余为 1。总分和维度分均按对应题目加权平均，最后四舍五入。`
].join('');

const COUPLE_DISCUSSIONS=[
  '当你需要被关心时，最希望对方做什么？平时可以怎样把这个需要说出来？',
  '一方在忙或不能见面时，希望怎么联系？试着约定一个两个人都能做到的联系节奏。',
  '各自需要哪些独处时间、社交或隐私空间？哪些安排希望事先告诉对方？',
  '意见有分歧时，可以用什么方式暂停并约好再谈？怎样的开场会让彼此愿意开口？',
  '哪些开销可以自己决定，哪些要一起商量？试着定一个双方都舒服的金额或分担方式。',
  '哪些未来计划现在想谈清，哪些可以晚些再决定？你们希望下次什么时候再聊？'
];

const COUPLE_FUTURE_DISCUSSIONS={
  6:'你们各自想在什么时候谈长期方向？可以先说清哪一件事，再约个时间接着聊？',
  12:'如果将来要异地，多久以及怎样见面才合适？双方各有什么需要先讲明的界限？',
  18:'你们各自如何理解长期承诺？现阶段希望做到哪一步，准备什么时候再确认彼此的想法？'
};

function weightedCoupleSimilarity(rows){
  const weight=rows.reduce((sum,row)=>sum+row.weight,0);
  return weight?rows.reduce((sum,row)=>sum+row.similarity*row.weight,0)/weight:0;
}

function compareCouple(t,a,b){
  const rows=t.questions.map((q,i)=>{
    const choiceA=q.options[a[i]];
    const choiceB=q.options[b[i]];
    if(!choiceA||!choiceB)throw Error('双方需要完成全部题目');
    const same=a[i]===b[i];
    const distance=q.rule==='category'?null:Math.abs(choiceA.value-choiceB.value);
    const important=q.rule==='expectation'&&distance>=COUPLE_IMPORTANT_GAP;
    const similarity=distance===null?(same?1:COUPLE_CATEGORY_SIMILARITY):orderedCoupleSimilarity(distance);
    const kind=same?'共同偏好':important?'重要期待差异':'可协商差异';
    const weight=q.rule==='expectation'?COUPLE_EXPECTATION_WEIGHT:1;
    return {
      i,dim:q.dim,rule:q.rule,distance,important,similarity,kind,weight,
      score:coupleScore(similarity),topic:t.dims[q.dim],
      a:choiceA.label,b:choiceB.label,aIndex:a[i],bIndex:b[i]
    };
  });
  const common=rows.filter(row=>row.kind==='共同偏好');
  const differences=rows.filter(row=>row.kind!=='共同偏好');
  const dimensions=t.dims.map((label,dim)=>{
    const items=rows.filter(row=>row.dim===dim);
    const commonCount=common.filter(row=>row.dim===dim).length;
    const differenceCount=items.length-commonCount;
    const importantCount=items.filter(row=>row.important).length;
    const negotiableCount=differenceCount-importantCount;
    const kind=importantCount?'有重要期待差异':differenceCount?'有可协商差异':'偏好一致';
    const value=weightedCoupleSimilarity(items);
    return {dim,label,value,score:coupleScore(value),kind,commonCount,differenceCount,importantCount,negotiableCount};
  });

  const priorityRows=differences.slice().sort((x,y)=>Number(y.important)-Number(x.important)||x.similarity-y.similarity||x.i-y.i);
  const discussed=new Set();
  const discussions=[];
  for(const row of priorityRows){
    if(discussed.has(row.dim))continue;
    discussed.add(row.dim);
    const text=row.important&&COUPLE_FUTURE_DISCUSSIONS[row.i+1]||COUPLE_DISCUSSIONS[row.dim];
    discussions.push({dim:row.dim,label:row.topic,text});
    if(discussions.length===3)break;
  }
  for(const {dim,label} of dimensions){
    if(discussions.length===3)break;
    if(discussed.has(dim))continue;
    discussions.push({dim,label,text:COUPLE_DISCUSSIONS[dim]});
  }

  return {rows,dimensions,common,differences,discussions,total:coupleScore(weightedCoupleSimilarity(rows))};
}
