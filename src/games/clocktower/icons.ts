// Also loaded by scripts/warm-images.mjs, so keep this file free of imports.

/**
 * Character icons, straight from the Chinese publisher's servers. They belong to the
 * publisher, so never commit the files to this public repo.
 */
const APP = "https://oss.gstonegames.com/data_file/clocktower";
const WIKI = "https://clocktower-wiki.gstonegames.com/images";

/** Kept in one folder, under the publisher's own spelling of our ids. */
const named = `
  beggar scapegoat gunslinger thief bureaucrat washerwoman librarian investigator chef empath
  fortune_teller undertaker monk ravenkeeper virgin slayer soldier mayor butler drunk recluse
  saint poisoner spy scarlet_woman baron imp voudon bishop judge matron apprentice grandmother
  sailor chambermaid exorcist innkeeper gambler gossip courtier professor minstrel tea_lady
  pacifist fool tinker moonchild goon lunatic godfather devils_advocate assassin mastermind
  zombuul pukka shabaloth po deviant bone_collector butcher harlot barista clockmaker dreamer
  snake_charmer mathematician flowergirl town_crier oracle savant seamstress philosopher artist
  juggler sage mutant sweetheart barber klutz evil_twin witch cerenovus pit-hag fang_gu
  vigormortis no_dashii vortox noble bounty_hunter pixie general preacher king cult_leader
  lycanthrope amnesiac engineer fisherman huntsman alchemist farmer magician choirboy
  poppy_grower atheist cannibal snitch puzzlemaster heretic damsel golem politician widow
  fearmonger psychopath goblin mezepheles marionette boomdandy lil_monsta lleech al-hadikhia
  legion leviathan riot gangster nightwatchman angel buddhist djinn doomsayer duchess fibbin
  fiddler hells_librarian revolutionary sentinel spirit_of_ivory stormcatcher toymaker`;

const elsewhere: Record<string, string> = {
  summoner: `${APP}/upload/202403/c_2685000701171_6b776d07.jpg`,
  steward: `${APP}/upload/202305/c_9219342584861_b889322f.jpg`,
  highpriestess: `${APP}/upload/202403/c_7239274181171_90052fc9.jpg`,
  harpy: `${APP}/upload/202307/c_4331482099861_0db1bfaf.jpg`,
  shugenja: `${APP}/upload/202310/c_9833664308961_ad73c43b.jpg`,
  plaguedoctor: `${APP}/upload/202310/c_9614144308961_fe5074b8.jpg`,
  ojo: `${APP}/upload/202310/c_6886084308961_f221dd48.jpg`,
  hatter: `${APP}/upload/202312/c_9723021341071_86da6df4.jpg`,
  kazali: `${APP}/upload/202312/c_7795403383071_0f9107d8.jpg`,
  villageidiot: `${APP}/upload/202401/c_2996546816071_b144d82c.jpg`,
  yaggababble: `${APP}/upload/202402/c_9719440568071_03aa8062.jpg`,
  banshee: `${APP}/upload/202404/c_1527923824171_6eff7fda.jpg`,
  ogre: `${APP}/upload/202405/c_0102424156171_21d2f372.jpg`,
  alsaahir: `${APP}/upload/202406/c_0969358269171_d18a1072.jpg`,
  zealot: `${APP}/upload/202408/c_8622652692271_a37e7f2c.jpg`,
  lordoftyphon: `${APP}/upload/202408/c_3707150105271_e57fc482.jpg`,
  boffin: `${APP}/upload/202410/c_2810398318271_0bc1440b.jpg`,
  balloonist: `${APP}/upload/202410/c_7787277188271_9eba6446.jpg`,
  acrobat: `${APP}/upload/202410/c_2958693199271_6cc6c522.jpg`,
  gnome: `${APP}/upload/202411/c_2576281040371_3babe7fd.jpg`,
  organgrinder: `${APP}/upload/202410/c_4549185199271_d0420902.jpg`,
  knight: `${APP}/upload/202304/c_7251125151861_73cfd5f9.jpg`,
  vizier: `${APP}/upload/202304/c_8651385151861_48d3dd5d.jpg`,
  shijie: `${APP}/upload/202301/c_8334197694761_80377ad9.jpg`,
  xionghaizi: `${APP}/upload/202301/c_6984587694761_17384eb3.jpg`,
  hundun: `${APP}/upload/202310/c_9149178608961_89693def.jpg`,
  taowu: `${APP}/upload/202310/c_9082388608961_e3ff7173.jpg`,
  qiongqi: `${APP}/upload/202310/c_3300298608961_2077dc45.jpg`,
  taotie: `${APP}/upload/202301/c_5897997694761_fbe1f00c.jpg`,
  heshang: `${APP}/upload/202301/c_4432977694761_315f1863.jpg`,
  yangguren: `${APP}/upload/202310/c_1981945308961_042e5529.jpg`,
  jinweijun: `${APP}/upload/202301/c_6646397694761_b8fa3a26.jpg`,
  humeiniang: `${APP}/upload/202310/c_4772055308961_7bc92354.jpg`,
  ganshiren: `${APP}/upload/202301/c_4215797694761_97f10b13.jpg`,
  jiaohuazi: `${APP}/upload/202310/c_4509255308961_63a95d5b.jpg`,
  shusheng: `${APP}/upload/202310/c_9486455308961_c35f60ab.jpg`,
  banxian: `${APP}/upload/202310/c_3833755308961_7e6f7e09.jpg`,
  shaxing: `${APP}/upload/202310/c_0178555308961_1721ee8f.jpg`,
  nichen: `${APP}/upload/202301/c_6302887694761_9ba8a0f3.jpg`,
  yinyangshi: `${APP}/upload/202301/c_4630967694761_bd56d041.jpg`,
  xizi: `${APP}/upload/202310/c_8392176308961_c524bafb.jpg`,
  wudaozhe: `${APP}/upload/202310/c_9233465308961_9aa67828.jpg`,
  qintianjian: `${APP}/upload/202301/c_4484677694761_241d43f7.jpg`,
  langzhong: `${APP}/upload/202301/c_9255777694761_7594675d.jpg`,
  jinyiwei: `${APP}/upload/202301/c_5878087694761_691045fa.jpg`,
  geling: `${APP}/upload/202310/c_3570909608961_efc2d989.jpg`,
  dianxiaoer: `${APP}/upload/202301/c_8586487694761_0ecde168.jpg`,
  dagengren: `${APP}/upload/202301/c_3777477694761_d60dec0e.jpg`,
  bianlianshi: `${APP}/upload/202310/c_2669745308961_3cd6048e.jpg`,
  ranfangfangzhu: `${APP}/upload/202404/c_0616062943171_bbdbbb4c.jpg`,
  yanluo: `${APP}/upload/202403/c_2190498760171_1c483826.jpg`,
  daoshi: `${APP}/upload/202301/c_0866187694761_98fba0d5.jpg`,
  diaomin: `${APP}/upload/202404/c_8385231943171_9383f742.jpg`,
  fangshi: `${APP}/upload/202301/c_9290087694761_94c7b6f3.jpg`,
  fengshuishi: `${APP}/upload/202404/c_0697822943171_0efef766.jpg`,
  guhuoniao: `${APP}/upload/202404/c_3002932943171_72f4def0.jpg`,
  mengpo: `${APP}/upload/202404/c_1302942943171_588f083d.jpg`,
  jinweijun2: `${APP}/upload/202403/c_7937248760171_37b438da.jpg`,
  shutong: `${APP}/upload/202404/c_2027903943171_36d374a5.jpg`,
  xuncha: `${APP}/upload/202404/c_7108682943171_ed7a0042.jpg`,
  zhen: `${APP}/upload/202404/c_1134823943171_5fc42e52.jpg`,
  yongjiang: `${APP}/upload/202404/c_3275680943171_caaa933e.jpg`,
  shiguan: `${APP}/upload/202404/c_7627472943171_a65c3206.jpg`,
  baojun: `${APP}/upload/202404/c_6000301943171_d2f257a6.jpg`,
  xizinew: `${APP}/upload/202410/c_0309859199271_214cc957.jpg`,
  dianyuzhang: `${APP}/upload/202401/c_5570117816071_2f5793fd.jpg`,
  qianke: `${APP}/upload/202401/c_2978127816071_ab841bc9.jpg`,
  tixingguan: `${APP}/upload/202301/c_7402377694761_cd9eb282.jpg`,
  chongfei: `${APP}/upload/202401/c_3373896816071_be9c7270.jpg`,
  yinluren: `${APP}/upload/202301/c_2147287694761_01761fcb.jpg`,
  jiubao: `${APP}/upload/202301/c_4591987694761_11d3a855.jpg`,
  rulianshi: `${APP}/upload/202301/c_5757097694761_2de60c7b.jpg`,
  gudiao: `${APP}/upload/202301/c_4078497694761_5c6ddcce.jpg`,
  niangjiushi: `${APP}/upload/202301/c_3356597694761_0a4b67e6.jpg`,
  yanshi: `${APP}/upload/202401/c_8796986816071_85680b81.jpg`,
  jianning: `${APP}/upload/202401/c_6705607816071_60588424.jpg`,
  daoke: `${APP}/upload/202403/c_5751437760171_79dd1401.jpg`,
  bingbi: `${APP}/upload/202403/c_5918227760171_7f310c1b.jpg`,
  limao: `${APP}/upload/202403/c_2553047760171_ed091519.jpg`,
  zhifu: `${APP}/upload/202404/c_2565080943171_2bd68241.jpg`,
  yishi: `${APP}/upload/202403/c_9168557760171_8ae6a36c.jpg`,
  huapi: `${APP}/upload/202403/c_8796728760171_7caa0950.jpg`,
  princess: `${WIKI}/f/f2/Princess.png`,
  hermit: `${WIKI}/1/1e/Hermit.png`,
  wraith: `${WIKI}/7/7c/Wraith.png`,
  wizard: `${APP}/web/icons/wizard.png`,
  xaan: `${APP}/web/icons/xaan.png`,
  cacklejack: `${WIKI}/5/5f/Cacklejack.png`,
  gardener: `${APP}/web/icons/gardener.png`,
  bootlegger: `${APP}/web/icons/bootlegger.png`,
  qilin: `${APP}/web/icons/qilin.png`,
  ferryman: `${APP}/web/icons/ferryman.png`,
  shelingchengzhi: `${APP}/web/icons/shelingchengzhi.png`,
  deusexfiasco: `${APP}/web/icons/deusexfiasco.png`,
  ventriloquist: `${WIKI}/3/35/Ventriloquist.png`,
  knaves: `${WIKI}/5/5d/Knaves.png`,
  pope: `${WIKI}/2/26/Pope.png`,
  godofug: `${WIKI}/f/f7/Godofug.png`,
  bigwig: `${WIKI}/9/9a/Big_wig.png`,
  hindu: `${WIKI}/b/b4/Hindu.png`,
  zenomancer: `${WIKI}/8/81/Zenomancer.png`,
  tor: `${WIKI}/1/1f/Tor.png`,
};

export const ICONS: ReadonlyMap<string, string> = new Map([
  ...named
    .trim()
    .split(/\s+/)
    .map((name) => [name.replace(/[^a-z0-9]/g, ""), `${APP}/role_icon/${name}.png`] as const),
  ...Object.entries(elsewhere),
]);
