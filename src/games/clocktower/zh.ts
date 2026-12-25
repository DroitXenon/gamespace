import type { Dictionary } from "@/lib/i18n";
import { zhCharacters } from "./zh-characters";
import { zhRules } from "./zh-rules";

/**
 * Simplified Chinese for every English text in this game. `zh.test.ts` fails if one is missing.
 * Character names follow the Chinese edition's wiki (clocktower-wiki.gstonegames.com).
 * The summaries are translated from our own English ones, never from official text.
 */
export const zh: Dictionary = {
  ...zhCharacters,
  ...zhRules,
  ", ": "，",

  // Teams and scripts
  Townsfolk: "镇民",
  Outsiders: "外来者",
  Minions: "爪牙",
  Demons: "恶魔",
  Travellers: "旅行者",
  Traveller: "旅行者",
  Other: "其他",
  "Trouble Brewing": "暗流涌动",
  "Bad Moon Rising": "黯月初升",
  "Sects & Violets": "梦殒春宵",
  "Custom script": "自定义剧本",
  Custom: "自定义",

  // Trouble Brewing
  Washerwoman: "洗衣妇",
  "Starts with two players, one of whom is a named Townsfolk.":
    "开局得知两名玩家，其中一人是某个指定的镇民。",
  Librarian: "图书管理员",
  "Starts with two players, one of whom is a named Outsider, or learns there are none.":
    "开局得知两名玩家，其中一人是某个指定的外来者；或得知没有外来者。",
  Investigator: "调查员",
  "Starts with two players, one of whom is a named Minion.":
    "开局得知两名玩家，其中一人是某个指定的爪牙。",
  Chef: "厨师",
  "Starts knowing how many pairs of evil players sit side by side.":
    "开局得知有几对邪恶玩家相邻而坐。",
  Empath: "共情者",
  "Learns each night how many of their two closest living neighbours are evil.":
    "每晚得知左右最近的两名存活玩家中有几人是邪恶的。",
  "Fortune Teller": "占卜师",
  "Picks two players a night and hears whether a Demon is among them. One good player always gives a false yes.":
    "每晚选两名玩家，得知其中是否有恶魔。有一名善良玩家总会被误报为恶魔。",
  Undertaker: "送葬者",
  "Learns at night which character was executed that day.": "夜里得知当天被处决的是什么角色。",
  Monk: "僧侣",
  "From night 2, shields one other player from the Demon each night.":
    "从第二夜起，每晚保护一名其他玩家不受恶魔伤害。",
  Ravenkeeper: "守鸦人",
  "When killed at night, picks a player and learns their character.":
    "在夜里死亡时，选一名玩家并得知其角色。",
  Virgin: "贞洁者",
  "On their first nomination, a Townsfolk nominator is executed on the spot.":
    "首次被提名时，如果提名者是镇民，提名者立即被处决。",
  Slayer: "猎手",
  "Once, in public during the day, picks a player. If it is the Demon, it dies.":
    "限一次，白天公开选一名玩家；如果是恶魔，则其死亡。",
  Soldier: "士兵",
  "The Demon cannot harm them.": "恶魔无法伤害他。",
  Mayor: "镇长",
  "Good wins if three are alive and nobody is executed. A night attack on them may hit someone else.":
    "只剩三人存活且当天无人被处决时，善良获胜。夜里受到攻击时，可能由别人代为死亡。",
  Butler: "管家",
  "Picks a master each night, and can vote the next day only when the master votes.":
    "每晚选一位主人，第二天只有主人投票时才能投票。",
  Drunk: "酒鬼",
  "Believes they are a Townsfolk, but has no working ability.": "以为自己是镇民，但能力无效。",
  Recluse: "陌客",
  "May show up as evil, or as a Minion or Demon, even when dead.":
    "可能被当作邪恶，或被当作爪牙、恶魔，死后也是如此。",
  Saint: "圣徒",
  "Their team loses if they are executed.": "如果被处决，其阵营落败。",
  Poisoner: "投毒者",
  "Poisons one player each night, lasting through the next day.":
    "每晚使一名玩家中毒，持续到第二天白天结束。",
  Spy: "间谍",
  "Sees the Grimoire every night. May show up as good, or as a Townsfolk or Outsider.":
    "每晚查看魔典。可能被当作善良，或被当作镇民、外来者。",
  "Scarlet Woman": "红唇女郎",
  "Takes over as the Demon if it dies while five or more players are alive.":
    "存活玩家不少于五人时，如果恶魔死亡，由她成为恶魔。",
  Baron: "男爵",
  "Brings extra Outsiders into the game.": "让场上多出外来者。",
  "+2 Outsiders": "外来者 +2",
  Imp: "小恶魔",
  "Kills one player each night from night 2. Killing themself passes the role to a Minion.":
    "从第二夜起每晚杀死一名玩家。如果杀死自己，由一名爪牙接任。",
  Bureaucrat: "官员",
  "Picks another player each night, whose vote counts three times the next day.":
    "每晚选一名其他玩家，其第二天的投票算三票。",
  Thief: "窃贼",
  "Picks another player each night, whose vote counts against the total the next day.":
    "每晚选一名其他玩家，其第二天的投票算负票。",
  Gunslinger: "枪手",
  "After each day's first vote count, may kill one of the voters.":
    "每天首次计票后，可以杀死一名投了票的玩家。",
  Scapegoat: "替罪羊",
  "May be executed in place of someone on their own side.": "同阵营的玩家被处决时，可能由他代替。",
  Beggar: "乞丐",
  "Can vote only with vote tokens given by dead players, and learns the giver's side.":
    "只能用死亡玩家给的投票标记投票，并得知给予者的阵营。",

  // Bad Moon Rising
  Grandmother: "祖母",
  "Starts knowing one good player and their character. Dies too if the Demon kills them.":
    "开局得知一名善良玩家及其角色。如果恶魔杀死此人，她也会死亡。",
  Sailor: "水手",
  "Cannot die. Picks a living player each night, and one of the two is drunk until dusk.":
    "不会死亡。每晚选一名存活玩家，两人之一醉酒到下个黄昏。",
  Chambermaid: "侍女",
  "Picks two other living players each night and learns how many woke for their ability.":
    "每晚选两名其他存活玩家，得知其中几人因自身能力醒来。",
  Exorcist: "驱魔人",
  "From night 2, picks a new player each night. A picked Demon does not wake, but learns who they are.":
    "从第二夜起，每晚选一名与上次不同的玩家。被选中的恶魔当晚不会醒来，但会得知驱魔人是谁。",
  Innkeeper: "旅店老板",
  "From night 2, keeps two players from dying each night. One of them is drunk until dusk.":
    "从第二夜起，每晚让两名玩家当晚不会死亡，其中一人醉酒到下个黄昏。",
  Gambler: "赌徒",
  "From night 2, guesses a player's character each night, and dies if wrong.":
    "从第二夜起，每晚猜一名玩家的角色，猜错则死亡。",
  Gossip: "造谣者",
  "May make one public statement a day. If it is true, someone dies that night.":
    "每天可以公开说一句话；如果属实，当晚会有一人死亡。",
  Courtier: "侍臣",
  "Once, at night, names a character, who is drunk for three nights and days.":
    "限一次，夜里指定一个角色，该角色醉酒三天三夜。",
  Professor: "教授",
  "Once, from night 2, picks a dead player, who comes back to life if they are a Townsfolk.":
    "限一次，从第二夜起，选一名死亡玩家；如果是镇民，则其复活。",
  Minstrel: "吟游诗人",
  "When a Minion is executed, everyone else is drunk until the next day's dusk.":
    "爪牙被处决时，其他所有玩家醉酒到第二天黄昏。",
  "Tea Lady": "茶艺师",
  "While both closest living neighbours are good, those neighbours cannot die.":
    "左右最近的两名存活玩家都是善良时，他们不会死亡。",
  Pacifist: "和平主义者",
  "Good players who are executed may survive.": "被处决的善良玩家可能不会死亡。",
  Fool: "弄臣",
  "Survives the first time they would die.": "第一次将要死亡时不会死亡。",
  Tinker: "修补匠",
  "Can die at any moment, for no reason.": "随时可能无故死亡。",
  Moonchild: "月之子",
  "On learning of their death, publicly picks a living player, who dies that night if good.":
    "得知自己死亡时，公开选一名存活玩家；如果其是善良的，当晚死亡。",
  Goon: "莽夫",
  "Each night, the first player to target them becomes drunk, and they join that player's side.":
    "每晚第一个选中他的玩家会醉酒，而他会转为该玩家的阵营。",
  Lunatic: "疯子",
  "Believes they are the Demon. The real Demon knows who they are and whom they pick.":
    "以为自己是恶魔。真正的恶魔知道他是谁，也知道他选了谁。",
  Godfather: "教父",
  "Starts knowing the Outsiders in play. Kills at night if an Outsider died that day.":
    "开局得知场上有哪些外来者。如果当天有外来者死亡，当晚可以杀人。",
  "1 more or 1 fewer Outsider": "外来者 +1 或 -1",
  "Devil's Advocate": "魔鬼代言人",
  "Picks a different living player each night, who survives execution the next day.":
    "每晚选一名与上次不同的存活玩家，其第二天被处决也不会死亡。",
  Assassin: "刺客",
  "Once, from night 2, kills a player through any protection.":
    "限一次，从第二夜起，杀死一名玩家，无视任何保护。",
  Mastermind: "主谋",
  "If the Demon is executed, the game lasts one more day. An execution then loses it for that player's team.":
    "恶魔被处决后，游戏再进行一天。这一天如果有人被处决，其阵营落败。",
  Zombuul: "僵怖",
  "From night 2, kills only if nobody died that day. Its first death is fake: it lives on, looking dead.":
    "从第二夜起，只有当天无人死亡时才能杀人。第一次死亡是假死：看似死亡，实则存活。",
  Pukka: "普卡",
  "Poisons one player each night. The player poisoned before that then dies.":
    "每晚使一名玩家中毒，上一个因此中毒的玩家随后死亡。",
  Shabaloth: "沙巴洛斯",
  "Kills two players each night from night 2. One of the previous night's picks may come back.":
    "从第二夜起每晚杀死两名玩家。前一晚被选中的玩家中，可能有一人复活。",
  Po: "珀",
  "From night 2, may kill one player a night. After choosing nobody, it kills three.":
    "从第二夜起，每晚可以杀死一名玩家。如果某晚谁也没选，下一晚杀死三人。",
  Apprentice: "学徒",
  "Gains a Townsfolk ability if good, or a Minion ability if evil, on their first night.":
    "在自己的首个夜晚，善良则获得一个镇民能力，邪恶则获得一个爪牙能力。",
  Matron: "女舍监",
  "May swap up to three pairs of seats a day. Players cannot leave their seats for private talks.":
    "每天最多可以交换三对玩家的座位。玩家不能离开座位私聊。",
  Judge: "法官",
  "Once, may decide whether another player's nomination ends in execution.":
    "限一次，可以决定另一名玩家发起的提名是否执行处决。",
  Bishop: "主教",
  "Only the Storyteller nominates, including at least one player from the other side each day.":
    "只有说书人可以提名，且每天至少提名一名对立阵营的玩家。",
  Voudon: "巫毒师",
  "Only they and the dead vote, with no tokens and no majority needed.":
    "只有他和死亡玩家可以投票，不需要投票标记，也不需要过半。",

  // Sects & Violets
  Clockmaker: "钟表匠",
  "Starts knowing how many seats separate the Demon from its nearest Minion.":
    "开局得知恶魔与最近的爪牙之间的座位距离。",
  Dreamer: "筑梦师",
  "Picks a player each night and hears one good and one evil character, one of them correct.":
    "每晚选一名玩家，得知一个善良角色和一个邪恶角色，其中一个是对的。",
  "Snake Charmer": "舞蛇人",
  "Picks a living player each night. If it is the Demon, they swap characters and sides, and the old Demon is poisoned.":
    "每晚选一名存活玩家。如果是恶魔，双方交换角色和阵营，原来的恶魔中毒。",
  Mathematician: "数学家",
  "Learns each night how many abilities went wrong because of other characters.":
    "每晚得知有几个能力因其他角色的影响而出错。",
  Flowergirl: "卖花女孩",
  "From night 2, learns whether a Demon voted that day.": "从第二夜起，得知当天恶魔是否投过票。",
  "Town Crier": "城镇公告员",
  "From night 2, learns whether a Minion nominated that day.":
    "从第二夜起，得知当天爪牙是否发起过提名。",
  Oracle: "神谕者",
  "From night 2, learns how many of the dead are evil.":
    "从第二夜起，得知死亡玩家中有几人是邪恶的。",
  Savant: "博学者",
  "May ask the Storyteller for two private statements a day: one true, one false.":
    "每天可以私下向说书人询问两条信息：一真一假。",
  Seamstress: "女裁缝",
  "Once, at night, picks two other players and learns whether they are on the same side.":
    "限一次，夜里选两名其他玩家，得知他们是否同一阵营。",
  Philosopher: "哲学家",
  "Once, at night, takes a good character's ability. The real one, if in play, is drunk.":
    "限一次，夜里获得一个善良角色的能力。如果该角色在场，则其醉酒。",
  Artist: "艺术家",
  "Once, during the day, privately asks the Storyteller one yes or no question.":
    "限一次，白天私下问说书人一个是非问题。",
  Juggler: "杂耍艺人",
  "On day 1, publicly guesses up to five players' characters, and learns that night how many were right.":
    "第一天公开猜测最多五名玩家的角色，当晚得知猜对了几个。",
  Sage: "贤者",
  "If the Demon kills them, learns two players, one of whom is the Demon.":
    "如果被恶魔杀死，得知两名玩家，其中一人是恶魔。",
  Mutant: "畸形秀演员",
  "May be executed for trying to convince people they are an Outsider.":
    "如果试图让别人相信自己是外来者，可能会被处决。",
  Sweetheart: "心上人",
  "Their death leaves one player drunk for the rest of the game.": "死亡后，一名玩家从此一直醉酒。",
  Barber: "理发师",
  "On the night after their death, the Demon may swap two players' characters.":
    "死亡后的当晚，恶魔可以交换两名玩家的角色。",
  Klutz: "呆瓜",
  "On learning of their death, publicly picks a living player. Their team loses if that player is evil.":
    "得知自己死亡时，公开选一名存活玩家；如果其是邪恶的，呆瓜的阵营落败。",
  "Evil Twin": "镜像双子",
  "Paired with a good player, each knowing the other. Evil wins if the good twin is executed. Good cannot win while both live.":
    "与一名善良玩家互为双子，彼此知道对方。善良双子被处决则邪恶获胜；两人都存活时善良无法获胜。",
  Witch: "女巫",
  "Curses a player each night, who dies if they nominate the next day. Stops working with three alive.":
    "每晚诅咒一名玩家，其第二天如果发起提名则死亡。只剩三人存活时失效。",
  Cerenovus: "洗脑师",
  "Each night, makes a player claim to be a chosen good character the next day, or risk execution.":
    "每晚让一名玩家第二天必须自称某个指定的善良角色，否则可能被处决。",
  "Pit-Hag": "麻脸巫婆",
  "From night 2, turns a player into a character not in play. Making a Demon leaves that night's deaths to the Storyteller.":
    "从第二夜起，把一名玩家变成一个不在场的角色。如果造出恶魔，当晚的死亡由说书人决定。",
  "Fang Gu": "方古",
  "Kills each night from night 2. The first Outsider it hits becomes the Fang Gu, and the old one dies.":
    "从第二夜起每晚杀人。首个被它攻击的外来者会成为方古，原来的方古死亡。",
  "+1 Outsider": "外来者 +1",
  Vigormortis: "亡骨魔",
  "Kills each night from night 2. Minions it kills keep their ability and poison a Townsfolk neighbour.":
    "从第二夜起每晚杀人。被它杀死的爪牙保留能力，并使邻近的一名镇民中毒。",
  "-1 Outsider": "外来者 -1",
  "No Dashii": "诺-达鲺",
  "Kills each night from night 2. Its nearest Townsfolk on each side is poisoned.":
    "从第二夜起每晚杀人。左右两侧最近的镇民中毒。",
  Vortox: "涡流",
  "Kills each night from night 2. Townsfolk get only false information. Evil wins on a day without an execution.":
    "从第二夜起每晚杀人。镇民只会得到错误信息。如果某天无人被处决，邪恶获胜。",
  Barista: "咖啡师",
  "Each night, a player either becomes sober and healthy with true information, or has their ability work twice.":
    "每晚让一名玩家清醒、健康并得到正确信息，或让其能力生效两次。",
  Harlot: "流莺",
  "From night 2, asks a living player to reveal their character. If they agree, both may die.":
    "从第二夜起，请一名存活玩家透露角色。对方同意后，两人可能都会死亡。",
  Butcher: "屠夫",
  "May nominate again after each day's first execution.": "每天首次处决后，可以再次提名。",
  "Bone Collector": "集骨者",
  "Once, at night, gives a dead player their ability back until dusk.":
    "限一次，夜里让一名死亡玩家重获能力，直到下个黄昏。",
  Deviant: "怪咖",
  "Cannot die by exile on a day they were funny.": "如果当天表现得有趣，就不会因流放而死亡。",

  // Main page
  "Start a notebook": "新建笔记",
  "Other members can't open your notebooks.": "其他成员看不到你的笔记。",
  "Your notebooks": "你的笔记",
  Scripts: "剧本",

  // New notebook
  "New notebook": "新建笔记",
  Script: "剧本",
  "Choose the script's JSON file": "选择剧本的 JSON 文件",
  "Or paste it": "或直接粘贴",
  "{name}: {n} characters": "{name}：{n} 个角色",
  "Paste or choose a script file first.": "请先粘贴或选择剧本文件。",
  "That isn't valid JSON. Paste the whole script file.": "JSON 格式无效，请粘贴完整的剧本文件。",
  "A script file should be a list of characters.": "剧本文件应该是一个角色列表。",
  "A script can have at most {max} characters.": "一个剧本最多 {max} 个角色。",
  "No characters were found in that script.": "剧本中没有找到角色。",
  "That file is too big to be a script.": "文件太大，不像是剧本。",
  "Could not read that file.": "无法读取该文件。",
  Players: "玩家",
  "Fewer {label}": "减少{label}",
  "More {label}": "增加{label}",
  "Some characters change these numbers.": "有些角色会改变这些数量。",
  Seats: "座位",
  "Your name": "你的名字",
  "Seat {n} name": "座位 {n} 的名字",
  You: "你",
  Name: "名字",
  "Notebook name": "笔记名称",
  "(optional)": "（选填）",
  "Starting...": "正在创建……",
  "Start notebook": "开始记录",

  // Notebook
  Notes: "笔记",
  "This notebook was changed somewhere else. Changes here aren't being saved.":
    "这份笔记已在别处修改，这里的更改不会保存。",
  "Load the other copy": "载入另一份",
  "Keep this copy": "保留这一份",
  "Not saved. Check your connection.": "未保存，请检查网络。",
  "Try again": "重试",
  "Saving...": "正在保存……",
  Saved: "已保存",
  "Add a Traveller": "添加旅行者",
  "Starting teams": "初始阵容",
  "May change it: {list}.": "可能改变阵容：{list}。",
  "{name} ({setup})": "{name}（{setup}）",
  "Night {n}": "第 {n} 夜",
  "Day {n}": "第 {n} 天",
  "Seat {n}": "座位 {n}",
  "Who you chose, what you learned": "你选了谁，得知了什么",
  "Claims, nominations, votes, executions": "声称的身份、提名、投票、处决",
  "Add {phase}": "添加{phase}",
  "Remove {phase}": "移除{phase}",
  "Anything else": "其他",
  "Theories, bluffs, plans": "推理、伪装、计划",
  "Delete this notebook for good?": "要永久删除这份笔记吗？",
  "Could not delete it. Check your connection.": "无法删除，请检查网络。",
  "Deleting...": "正在删除……",
  "Delete notebook": "删除笔记",
  you: "你",

  // Seats
  " alive": " 人存活",
  "{n} vote to execute": "处决需 {n} 票",
  "{n} votes to execute": "处决需 {n} 票",
  "{n} ghost vote left": "剩余 {n} 张死人票",
  "{n} ghost votes left": "剩余 {n} 张死人票",
  "dead, ghost vote used": "已死亡，死人票已用",
  "dead, ghost vote left": "已死亡，死人票未用",
  "probably good": "可能是善良",
  "probably evil": "可能是邪恶",
  "maybe {names}": "可能是{names}",
  " or ": "或",
  "has a note": "有笔记",
  Done: "完成",
  Dead: "死亡",
  "Ghost vote used": "死人票已用",
  Good: "善良",
  Evil: "邪恶",
  "Seems good": "像善良",
  "Seems evil": "像邪恶",
  "What you've told people": "你对别人说过什么",
  "Claims, votes, who they talked to": "声称的身份、投票、和谁聊过",
  "Your character": "你的角色",
  "Could be": "可能是",
  Seat: "座位",
  "This is me": "这是我",
  "Move clockwise": "顺时针移动",
  "Move anticlockwise": "逆时针移动",
  "Remove {name} and your notes on them?": "要移除 {name} 以及相关笔记吗？",
  Remove: "移除",

  // Script reference
  "Night order": "夜间行动顺序",
  "First night": "首个夜晚",
  "Other nights": "其他夜晚",
  "Minions learn each other and the Demon": "爪牙互相认识，并得知恶魔是谁",
  "Demon learns the Minions and three bluffs": "恶魔得知爪牙是谁，以及三个可伪装的角色",
  "Not in these lists, so check the script or wiki: {names}.":
    "未列入以上顺序，请查看剧本或百科：{names}。",
  "A guide only: official updates can move characters. Evil learns its team and bluffs only with 7 or more players.":
    "仅供参考：官方更新可能调整顺序。只有 7 人及以上时，邪恶阵营才会互相认识并得知伪装角色。",
  "{name} on the wiki": "{name}的百科页面",
  Wiki: "百科",
  "No summary here yet. See the wiki or your script.": "暂无简介，请查看百科或剧本。",
  " Setup: {setup}.": "初始设置：{setup}。",
  "Your notes: {names}": "你的笔记：{names}",

  // Votes, claims, marks and rules
  "Fabled and Loric": "传奇与奇遇",
  "Hua Deng Chu Shang": "华灯初上",
  "Not set": "未填写",
  "Insert into {label}": "插入到{label}",
  "+ Player": "+ 玩家",
  "+ Character": "+ 角色",
  "+ Day": "+ 轮次",
  "Someone": "某人",
  "Nominated by": "提名者",
  "Nominee": "被提名者",
  "Who voted": "谁投了票",
  "{name} (dead)": "{name}（死）",
  "Exile needs {n} with the players as they are now. No ghost votes are spent.": "按目前人数，流放需 {n} 人支持，不消耗死人票。",
  "Execution needs {n} with the players as they are now, and the most votes today.": "按目前人数，处决需 {n} 票，且为当天最高票。",
  "Exiled": "已流放",
  "Executed": "已处决",
  "Mark {name} dead": "标记 {name} 死亡",
  "Day": "日期",
  "Delete this nomination?": "要删除这次提名吗？",
  "Delete": "删除",
  "Add a nomination, {day}": "添加提名（{day}）",
  "Write down who nominated whom and who voted. Votes by the dead use up ghost votes.": "记录谁提名了谁、谁投了票。死者投票会自动用掉死人票。",
  "{by} nominated {on}": "{by} 提名 {on}",
  "{n} vote": "{n} 票",
  "{n} votes": "{n} 票",
  "Votes": "投票",
  "Rules": "规则",
  "Quick rules": "规则速查",
  "Jinxes": "相克规则",
  "{a} and {b}": "{a} 与 {b}",
  "says {name}": "自称{name}",
  "Is drunk": "醉酒",
  "Is poisoned": "中毒",
  "Is protected": "受保护",
  "Is mad": "疯狂",
  "Drunk (badge)": "醉",
  "Poisoned (badge)": "毒",
  "Protected (badge)": "护",
  "Mad (badge)": "疯",
  "Died": "死亡",
  "Said they are {name}": "自称{name}",
  "Nominated {name}": "提名了 {name}",
  "Voted on {name}": "投票给 {name}",
  "Nominated by {name}, votes: {n}": "被 {name} 提名，{n} 票",
  "Timeline": "时间线",
  "Tonight or today": "当前状态",
  "You say you are": "你自称",
  "Says they are": "自称",
  "Demon's bluffs": "恶魔的伪装",
  "If you are evil: the good characters that are not in play.": "如果你是邪恶阵营：填写不在场的善良角色。",
  "Bluff {n}": "伪装 {n}",

  "(can be filled in later)": "（可以之后再填）",
  "Characters": "角色",
  "All characters": "全部角色",
  "All": "全部",
  "From": "来源",
  "Type": "类型",
  "Shan Yu Yu Lai": "山雨欲来",
  "Experimental": "实验性",
  "Search characters": "搜索角色",
  "Search names and abilities": "搜索名字或能力",
  "No characters match.": "没有符合的角色。",

  "Rename notebook": "重命名笔记",
  "Save": "保存",
  "Cancel": "取消",
  "Type a name first.": "请先输入名称。",
  "Could not rename it. Try again in a moment.": "无法重命名，请稍后再试。",

  // Example
  "Example notebook": "示例笔记",
  "Try anything here. Changes are not saved.": "可以随意试用，改动不会保存。",
  "Changed their story on Day 2.": "第 2 天改口了。",
  "Says there are no Outsiders, but there should be one. Perhaps they are the Drunk.": "说没有外来者，但这个人数应该有一名。可能就是酒鬼。",
  "Empath: 0. Beta and Theta both look good.": "共情者：0。Beta 和 Theta 都像善良。",
  "Zeta learned that Theta or Delta is the Slayer. Delta was executed.": "Zeta 得知 Theta 和 Delta 之一是猎手。Delta 被处决。",
  "Beta died. Empath: 1. My neighbours are now Gamma and Theta, so Gamma looks evil.": "Beta 死亡。共情者：1。现在邻近的是 Gamma 和 Theta，所以 Gamma 像邪恶。",
  "Epsilon learned that Delta was the Poisoner.": "Epsilon 得知 Delta 是投毒者。",
  "Nominate Gamma next. Three votes are enough with six alive.": "接下来提名 Gamma。六人存活，三票就够。",

  // Errors
  "Check the players and script, then try again.": "请检查玩家和剧本后重试。",
  "Could not start the notebook. Try again in a moment.": "无法创建笔记，请稍后再试。",
  "Could not delete it. Try again in a moment.": "无法删除，请稍后再试。",
  "Could not reach the server. Check your connection and try again.":
    "无法连接服务器，请检查网络后重试。",
};
