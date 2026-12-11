/* 午夜标本馆 · 数据层
   题库、物种档案、作息小字。换主题只改这个文件。 */
window.MUSEUM_DATA = (function () {
  'use strict';

  var species = {
    manul: {
      name: '豹猫',
      latin: 'Otocolobus manul',
      alias: '兔狲',
      code: 'M-0031',
      letter: 'M',
      site: '某条人少的街',
      verdict: '你不缺人，你缺的是不消耗你的人。',
      finding: '该标本独处时体态舒展，进食规律。被要求社交时出现明显撤退行为，撤退路线固定。经年累月，在同一位置蹲守同一块石头。对陌生人保持 3 米以上距离，对熟人保持 30 厘米。熟人不理解这 30 厘米是怎么来的，豹猫也不打算解释。',
      handling: '禁止突然靠近。如需接触，请先递食物，再退后三步。若对方主动靠近，视为许可，但许可只维持当天。',
      friend: '北极狐',
      storage: '阴面，通风，勿扰',
      highlight: '我不是不合群，我只是不需要靠合群来证明自己。',
      variant: {
        title: '赤色豹猫',
        text: '社交距离缩短至 0，但情绪回收期延长至三天。',
        tag: '建议单独存放，勿与其他标本混养。'
      }
    },

    collie: {
      name: '边境牧羊犬',
      latin: 'Canis lupus familiaris',
      alias: '边牧',
      code: 'C-0007',
      letter: 'C',
      site: '某个会议室的角落',
      verdict: '你不是好说话，你是全组唯一的承重墙。',
      finding: '该标本对所有在场个体表现出稳定的照顾行为，频率高于进食。在群体中自动承担协调、提醒、收尾三项职能，无人指派。出现问题时会先检查是不是自己的责任。夜间仍在检查群消息，理由是“万一有人找我”。',
      handling: '可直接接触。但请定期主动询问“你还好吗”，否则该标本会在无人察觉的情况下自行耗尽。',
      friend: '游隼',
      storage: '明亮，有活可干，勿长期独处',
      highlight: '大家都说我好相处，其实我只是先看见了别人的难。',
      variant: {
        title: '过度牧羊的边牧',
        text: '开始管不认识的人。地铁上会想维持秩序。',
        tag: '劝其停止放牧，无人可放时请给一只假羊。'
      }
    },

    peregrine: {
      name: '游隼',
      latin: 'Falco peregrinus',
      alias: '',
      code: 'F-0221',
      letter: 'F',
      site: '一栋楼的顶层',
      verdict: '你不是不感性，你是把它排在待办清单最后一项。',
      finding: '目标明确，路径最短。讨论超过五分钟即出现不耐烦体征。能在一句话内把闲谈转成结论。对被问“你开心吗”一节，表现出明显的卡顿，记录员追问三次，均以“这个问题没有标准答案”作答。',
      handling: '不建议长时间交谈。如需合作，请直接给出目标与截止时间，中间过程免谈。',
      friend: '北极狐',
      storage: '高处，视野开阔，免打扰',
      highlight: '我不是不感性，我是把它排在待办清单最后一项。',
      variant: {
        title: '悬停的游隼',
        text: '已在目标上方停住，迟迟不俯冲，理由是“还没准备好”。',
        tag: '罕见的犹豫个体，记录员已观察四个月。'
      }
    },

    fox: {
      name: '北极狐',
      latin: 'Vulpes lagopus',
      alias: '',
      code: 'V-0119',
      letter: 'V',
      site: '一场散了的聚会',
      verdict: '你最擅长的不是说话，是不被追问。',
      finding: '对新环境适应极快，三分钟内即可融入任意群体。冷场频率在其在场时显著下降。被追问私人问题时转移话题的成功率为本馆最高。记录员未能获取该标本的任何真实情绪数据，但其尾巴尖在提到某件事时曾短暂僵住 0.4 秒。',
      handling: '可正常接触。但请注意，它讲的每一句玩笑，都可能是它不方便直接说的事。',
      friend: '豹猫',
      storage: '靠窗，有人来往，勿单独关灯',
      highlight: '我把气氛照顾得很好，但很少有人问我好不好。',
      variant: {
        title: '换毛期的北极狐',
        text: '伪装失效，情绪外露，短暂地不会讲笑话。',
        tag: '此期间请勿拍摄，勿记录，勿传播。'
      }
    },

    capybara: {
      name: '水豚',
      latin: 'Hydrochoerus hydrochaeris',
      alias: '',
      code: 'H-0002',
      letter: 'H',
      site: '温水池边',
      verdict: '你不是懒，你是把“值得”这两个字算得很清楚。',
      finding: '活动量极低，但对“是否参与”有清晰的判断，判断后不再更改。在群体争端中常处于旁观位置，偶尔用一句“都可以”终止讨论。被评价为“放松得可疑”。记录员怀疑其内部并非松弛，而是省电。',
      handling: '无需看护。可与其他标本同池。建议每日投喂一次，不必催促其活动，催促无效。',
      friend: '边牧',
      storage: '浅水，向阳，无人催促',
      highlight: '我不是没在努力，我是在省着用。',
      variant: {
        title: '突然站起来的水豚',
        text: '罕见。该标本忽然决定要去做一件拖延了三年的事，并在四十八小时内做完。',
        tag: '请勿阻拦。'
      }
    }
  };

  // 标签底部那行小字：作息 × 物种
  var rhythmLines = {
    'night|manul': '该标本在馆内活动时间为 23:00–04:00，白天状态为待机。',
    'day|manul': '该标本清晨清醒，入夜即失去应答能力。',
    'chaos|manul': '该标本的作息记录共有三份，互相矛盾。',

    'night|collie': '该标本夜间仍在巡视，馆方已关闭其消息提醒，未成功。',
    'day|collie': '该标本在日落前完成全部照料工作，入夜后离线。',
    'chaos|collie': '该标本的日程表每日重写一次，从未执行完。',

    'night|peregrine': '该标本在夜间完成当日全部计划，白天用于恢复。',
    'day|peregrine': '该标本在正午前解决所有事项，午后不再接单。',
    'chaos|peregrine': '该标本的目标清单在凌晨三点更新，更新频率不稳定。',

    'night|fox': '该标本在夜里话说得最多，白天难得开口。',
    'day|fox': '该标本天亮后开始营业，天黑后自动下班。',
    'chaos|fox': '该标本的活跃时段无法预测，馆方已放弃排班。',

    'night|capybara': '该标本夜间仍泡在原处，未移动，状态良好。',
    'day|capybara': '该标本日落后停止一切活动，包括思考。',
    'chaos|capybara': '该标本的作息表已被馆方列为不公开资料。'
  };

  var questions = [
    {
      text: '约在凌晨 2:47 见面，你几点到？',
      options: [
        { key: 'manul', text: '2:31，在马路对面先看十分钟', rhythm: 'night' },
        { key: 'fox', text: '2:44，到了但站远点', rhythm: 'night' },
        { key: 'peregrine', text: '2:45，精确到分钟，路上已经想好谈什么', rhythm: 'day' },
        { key: 'collie', text: '2:47 整，一路小跑，气喘吁吁', rhythm: 'chaos' }
      ]
    },
    {
      text: '有人在聚会上一直跟你说话，你——',
      options: [
        { key: 'manul', text: '听，点头，心里倒数' },
        { key: 'fox', text: '找机会接话，把话题拐到别人身上' },
        { key: 'collie', text: '开始收拾桌上的杯子，用行动结束对话' },
        { key: 'peregrine', text: '直接问：“所以你找我到底什么事”' },
        { key: 'fox', text: '把耳朵借出去，眼神已经在别的地方' }
      ]
    },
    {
      text: '手机显示 9 小时前有人发了“在吗”，你——',
      options: [
        { key: 'collie', text: '回：“在，怎么了”', rhythm: 'day' },
        { key: 'manul', text: '先看对方朋友圈，判断事情严重性', rhythm: 'night' },
        { key: 'fox', text: '回：“刚看到。”然后把手机扣下', rhythm: 'chaos' },
        { key: 'capybara', text: '不回。他要是真有事会再发的', rhythm: 'chaos' }
      ]
    },
    {
      text: '做题目时，一共就两个选项，你选了三次都没选下去——',
      options: [
        { key: 'peregrine', text: '干脆把题撕了，重新写一套' },
        { key: 'collie', text: '问旁边的人：“你选哪个？”' },
        { key: 'manul', text: '卡住，坐着，看这两行字看到眼睛发酸' },
        { key: 'capybara', text: '挑一个看起来顺眼的得过且过' },
        { key: 'capybara', text: '两个都选，反正也没人检查' }
      ]
    },
    {
      text: '朋友在你面前哭了。你的第一动作是——',
      options: [
        { key: 'collie', text: '待着不动，递纸巾，等他自己开口' },
        { key: 'manul', text: '先问一句：“你现在想说话，还是想安静？”' },
        { key: 'peregrine', text: '把整件事从头捋一遍，找出问题在哪' },
        { key: 'capybara', text: '说：“哭完了我们吃点东西。”' }
      ]
    },
    {
      text: '有人在深夜给你讲一个一点都不好笑的笑话——',
      options: [
        { key: 'collie', text: '笑。“哈哈。”' },
        { key: 'peregrine', text: '认真分析这个笑话的问题出在哪' },
        { key: 'fox', text: '讲一个更烂的，把场子救回来' },
        { key: 'manul', text: '说：“你继续，我在听。”然后真的在听' }
      ]
    },
    {
      text: '一群人吵了十分钟该走哪条路——',
      options: [
        { key: 'peregrine', text: '拍板：“走左边，出问题算我的。”' },
        { key: 'collie', text: '挨个问，找一个所有人都能接受的说法' },
        { key: 'manul', text: '往后退一步，走在最后，到了再说' },
        { key: 'fox', text: '说：“都行，反正都会迷路。”然后继续走' },
        { key: 'fox', text: '谁也没问，自己往反方向走了' }
      ]
    },
    {
      text: '别人说你“想太多了”——',
      options: [
        { key: 'peregrine', text: '当场把逻辑摆清楚，证明自己没想多' },
        { key: 'fox', text: '笑一下：“可能是吧。”' },
        { key: 'manul', text: '点头，然后回去继续想' },
        { key: 'capybara', text: '有点难受，但决定先不想了，明天再说' },
        { key: 'capybara', text: '想了想，觉得对方说得对，于是不想了' }
      ]
    },
    {
      text: '你画了很久的东西被评价“还行”——',
      options: [
        { key: 'peregrine', text: '追问：“具体哪里还行？”' },
        { key: 'fox', text: '嘴上说没事，转头跟最好的朋友吐槽' },
        { key: 'manul', text: '点头：“嗯，我再改改。”然后放三个月' },
        { key: 'capybara', text: '接受：“可能确实还行吧。”然后去吃夜宵' }
      ]
    },
    {
      text: '如果世界明天结束，今晚你——',
      options: [
        { key: 'peregrine', text: '把没做完的事做完' },
        { key: 'collie', text: '挨个告诉所有人：结束了' },
        { key: 'manul', text: '一个人待着，把窗户打开' },
        { key: 'capybara', text: '睡。反正也做不完' },
        { key: 'capybara', text: '去吃点好的，明天再说' }
      ]
    },
    {
      text: '一条你完全看不懂的新闻刷屏了，你的反应——',
      options: [
        { key: 'peregrine', text: '先把来源查清楚，再决定信不信', rhythm: 'day' },
        { key: 'collie', text: '转发给朋友：“你看懂了吗”', rhythm: 'chaos' },
        { key: 'manul', text: '看一会儿，关掉，继续做自己的事', rhythm: 'night' },
        { key: 'fox', text: '发一句“什么鬼”，然后加入讨论', rhythm: 'chaos' }
      ]
    },
    {
      text: '标本馆让你自己选你的介绍上写什么——',
      options: [
        { key: 'manul', text: '别来打扰我' },
        { key: 'collie', text: '有事找我' },
        { key: 'peregrine', text: '已完成' },
        { key: 'capybara', text: '随便，能挂上就行' }
      ]
    }
  ];

  return {
    species: species,
    rhythmLines: rhythmLines,
    questions: questions,
    rhythms: { night: '夜行', day: '日行', chaos: '混乱' }
  };
})();
