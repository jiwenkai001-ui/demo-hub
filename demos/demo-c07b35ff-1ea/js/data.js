/* 禅悦 · 瑜伽普拉提 - H5 网页版数据层（浏览器 localStorage） */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  root.Store = api;
})(typeof window !== 'undefined' ? window : globalThis, function () {
  'use strict';

  // factory 内部自行解析存储对象（不依赖外层 root 参数）
  var storage = (typeof window !== 'undefined' && window.localStorage)
    ? window.localStorage
    : (typeof localStorage !== 'undefined' ? localStorage : null);

  var KEYS = {
    BOOKINGS: 'zy_bookings_v1',
    MEMBER: 'zy_member_v1',
    CARD: 'zy_card_v1',
    COUPONS: 'zy_coupons_v1',
  };

  var COURSES = [
    { id:'c1', name:'晨光流瑜伽', type:'瑜伽', level:'初级', duration:60, teacher:'林静', teacherId:'t1', time:'07:30', weekday:'周一 / 周三 / 周五', weekdays:[1,3,5], room:'大瑜伽厅', spots:16, booked:11, credits:1, emoji:'🧘‍♀️', color:'#2F6B5A', tags:['舒展','唤醒'], rating:4.9, reviews:48, desc:'以柔和连贯的体式序列唤醒身体，配合呼吸流动，开启元气满满的一天。适合各阶段练习者，重点拉伸脊柱与肩颈。' },
    { id:'c2', name:'普拉提核心塑形', type:'普拉提', level:'中级', duration:50, teacher:'苏晴', teacherId:'t2', time:'10:00', weekday:'周二 / 周四', weekdays:[2,4], room:'普拉提教室', spots:10, booked:9, credits:1, emoji:'🤸‍♀️', color:'#C9A063', tags:['核心','塑形'], rating:4.9, reviews:36, desc:'借助普拉提垫上动作精准激活深层核心肌群，改善体态、紧致线条，提升身体控制力与稳定性。' },
    { id:'c3', name:'阴瑜伽 · 深度放松', type:'瑜伽', level:'初级', duration:75, teacher:'林静', teacherId:'t1', time:'14:30', weekday:'每天', weekdays:[0,1,2,3,4,5,6], room:'静心厅', spots:14, booked:6, credits:1, emoji:'🌿', color:'#6E8E7E', tags:['放松','冥想'], rating:4.8, reviews:52, desc:'长时间停留于被动体式，放松筋膜与情绪，适合压力大、需要深度舒缓的你。配合颂音冥想，彻底释放身心。' },
    { id:'c4', name:'空中瑜伽', type:'瑜伽', level:'高级', duration:60, teacher:'Mia', teacherId:'t3', time:'18:30', weekday:'周一 / 周五', weekdays:[1,5], room:'空中吊床厅', spots:8, booked:8, credits:2, emoji:'🪷', color:'#A67C9E', tags:['倒立','趣味'], rating:4.9, reviews:41, desc:'借助吊床完成反重力体式，减轻脊柱压力，挑战平衡与柔韧，充满趣味的空中体验。需有一定瑜伽基础。' },
    { id:'c5', name:'大器械普拉提', type:'普拉提', level:'中级', duration:55, teacher:'苏晴', teacherId:'t2', time:'19:30', weekday:'周三 / 周六', weekdays:[3,6], room:'器械私教室', spots:6, booked:3, credits:2, emoji:'💪', color:'#B0805A', tags:['器械','精准'], rating:5.0, reviews:28, desc:'使用核心床等大型器械，提供恰到好处的阻力与支撑，精准训练深层肌肉，高效改善体态与腰腹线条。' },
    { id:'c6', name:'睡前修复瑜伽', type:'瑜伽', level:'初级', duration:45, teacher:'Mia', teacherId:'t3', time:'20:30', weekday:'每天', weekdays:[0,1,2,3,4,5,6], room:'静心厅', spots:14, booked:5, credits:1, emoji:'🌙', color:'#5B7B8A', tags:['助眠','修复'], rating:4.8, reviews:63, desc:'温和的睡前序列，舒缓神经系统，释放一天的疲惫，帮助你进入深度好睡眠。适合睡前放松练习。' },
  ];

  var TRAINERS = [
    { id:'t1', name:'林 静', enName:'Jing Lin', title:'资深瑜伽导师', years:9, rating:4.9, students:1200, emoji:'🧘‍♀️', color:'#2F6B5A', specialties:['哈他瑜伽','阴瑜伽','呼吸疗愈','产后修复'], intro:'深耕瑜伽教学九年，RYT500 认证导师。教学风格温柔细腻，注重呼吸与身体的连接，擅长帮助学员在练习中找到内在的平静与力量。', certs:['RYT 500 认证','阴瑜伽 200h','产后修复导师'], price:399, privateIntro:'一对一私教，从呼吸与基础体式入手，帮你建立安全稳定的练习习惯，尤其适合初学者与产后修复。', slots:['09:00','10:30','15:00','19:00'] },
    { id:'t2', name:'苏 晴', enName:'Qing Su', title:'普拉提主理人', years:7, rating:4.9, students:980, emoji:'🤸‍♀️', color:'#C9A063', specialties:['器械普拉提','体态矫正','核心塑形','运动康复'], intro:'Balanced Body 认证普拉提导师，专注体态管理与核心训练。以精准的解剖学视角设计课程，让每一寸肌肉都找到正确的发力方式。', certs:['Balanced Body 认证','体态评估师','运动康复师'], price:459, privateIntro:'通过专业体态评估，定制专属普拉提训练方案，精准改善圆肩驼背、骨盆前倾等体态问题。', slots:['08:00','11:00','16:30','20:00'] },
    { id:'t3', name:'Mia', enName:'Mia Chen', title:'空中瑜伽导师', years:6, rating:4.8, students:760, emoji:'🪷', color:'#A67C9E', specialties:['空中瑜伽','流瑜伽','柔韧提升','空中舞韵'], intro:'活力四射的空中瑜伽导师，擅长将力量与柔美融合。她的课堂充满音乐与欢笑，让每一次练习都成为一场轻盈的空中舞蹈。', certs:['空中瑜伽认证','流瑜伽 300h','空中舞韵导师'], price:429, privateIntro:'一对二空中私教体验，带你克服倒立恐惧，解锁优雅的空中体式，拍出属于自己的空中美照。', slots:['10:00','14:00','18:00','20:30'] },
  ];

  var PRIVATE_PLANS = [
    { id:'pp1', name:'单节体验', sessions:1, price:399, unit:'/节', badge:'', desc:'初次尝试，感受私教魅力' },
    { id:'pp2', name:'10 节塑形', sessions:10, price:3380, unit:'/10节', badge:'省 ¥610', desc:'系统训练，稳步提升' },
    { id:'pp3', name:'20 节进阶', sessions:20, price:6280, unit:'/20节', badge:'省 ¥1700', desc:'深度塑造，蜕变可见' },
  ];

  var REVIEWS = [
    { id:'r1', courseId:'c1', user:'学员_小满', avatar:'满', rating:5, date:'2026-12-08', text:'跟着林老师练了三个月，肩颈舒服太多了，早课真的很治愈！' },
    { id:'r2', courseId:'c1', user:'Yuki', avatar:'Y', rating:5, date:'2026-12-02', text:'节奏刚刚好，零基础也完全跟得上，已经成了我的晨间习惯。' },
    { id:'r3', courseId:'c2', user:'学员_安', avatar:'安', rating:5, date:'2026-12-10', text:'苏老师纠错特别细致，核心发力感找对了，腰围小了一圈。' },
    { id:'r4', courseId:'c2', user:'Cindy', avatar:'C', rating:4, date:'2026-11-28', text:'器械课很专业，强度对新手稍大，坚持下来效果明显。' },
    { id:'r5', courseId:'c4', user:'学员_婷', avatar:'婷', rating:5, date:'2026-12-05', text:'第一次空中瑜伽就爱上啦，Mia 超有耐心，完全不怕摔～' },
    { id:'r6', courseId:'c5', user:'学员_辰', avatar:'辰', rating:5, date:'2026-12-11', text:'大器械强烈推荐！体态改善肉眼可见，环境也很干净。' },
    { id:'r7', courseId:'c3', user:'学员_悦', avatar:'悦', rating:5, date:'2026-12-06', text:'加班后的一节阴瑜伽，整个人都松弛下来了，睡眠也好多了。' },
    { id:'r8', courseId:'c6', user:'学员_舟', avatar:'舟', rating:5, date:'2026-12-09', text:'睡前必练，助眠效果一绝，老师声音特别温柔。' },
  ];

  var RENEW_PLANS = [
    { id:'p1', name:'月卡', price:699, original:899, unit:'/月', credits:30, validity:'30 天', badge:'', recommended:false, benefits:['全时段团课畅约','每月 30 次课','免费储物柜'] },
    { id:'p2', name:'季卡', price:1888, original:2597, unit:'/季', credits:100, validity:'90 天', badge:'省 ¥709', recommended:true, benefits:['全时段团课畅约','100 次课程','赠送 2 节私教课','专属储物柜'] },
    { id:'p3', name:'年卡', price:5888, original:8388, unit:'/年', credits:400, validity:'365 天', badge:'省 ¥2500', recommended:false, benefits:['全时段团课畅约','400 次课程','赠送 8 节私教课','生日礼遇','优先约课'] },
    { id:'p4', name:'私教礼包', price:2688, original:3200, unit:'/10节', credits:10, validity:'180 天', badge:'一对一', recommended:false, benefits:['10 节一对一私教','专属训练计划','体态评估 2 次','饮食建议'] },
  ];

  var INITIAL_COUPONS = [
    { id:'cp1', name:'新客续费券', amount:100, condition:'满 1000 可用', expire:'2027-12-31', used:false },
    { id:'cp2', name:'老友专享券', amount:50, condition:'满 500 可用', expire:'2027-06-30', used:false },
    { id:'cp3', name:'生日礼遇券', amount:200, condition:'满 2000 可用', expire:'2027-11-30', used:false },
  ];

  var DEFAULT_MEMBER = { name:'小悦', phone:'138****8088', level:'银卡会员', avatarText:'悦', joinDate:'2025-06-18', points:2680 };
  var DEFAULT_CARD = { planName:'季卡', credits:42, totalCredits:100, expireDate:'2027-03-15', cardNo:'ZY 2025 0618' };

  function read(key, fallback) {
    try {
      if (!storage) return fallback;
      var v = storage.getItem(key);
      if (v === null || v === undefined || v === '') return fallback;
      return JSON.parse(v);
    } catch (e) { return fallback; }
  }
  function write(key, value) {
    try {
      if (!storage) return { data:null, error:'NO_STORAGE' };
      storage.setItem(key, JSON.stringify(value));
      return { data:value, error:null };
    } catch (e) { return { data:null, error:'CLIENT_EXCEPTION' }; }
  }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  function ensureInit() {
    if (!read(KEYS.MEMBER, null)) write(KEYS.MEMBER, clone(DEFAULT_MEMBER));
    if (!read(KEYS.CARD, null)) write(KEYS.CARD, clone(DEFAULT_CARD));
    if (!read(KEYS.BOOKINGS, null)) write(KEYS.BOOKINGS, []);
    if (!read(KEYS.COUPONS, null)) write(KEYS.COUPONS, clone(INITIAL_COUPONS));
  }
  ensureInit();

  function formatDate(d) {
    var y = d.getFullYear(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0');
    return y + '-' + m + '-' + day;
  }
  function formatNow() {
    var d = new Date(), m = String(d.getMonth()+1).padStart(2,'0'), day = String(d.getDate()).padStart(2,'0'), h = String(d.getHours()).padStart(2,'0'), min = String(d.getMinutes()).padStart(2,'0');
    return m + '-' + day + ' ' + h + ':' + min;
  }

  function listBookings() { return { data: read(KEYS.BOOKINGS, []), error:null }; }
  function addBooking(booking) {
    var list = read(KEYS.BOOKINGS, []);
    var item = Object.assign({ type:'group' }, booking, { id:'b'+Date.now(), status:'booked', createdAt:formatNow() });
    list.unshift(item);
    var res = write(KEYS.BOOKINGS, list);
    return res.error ? { data:null, error:res.error } : { data:item, error:null };
  }
  function cancelBooking(id) {
    var list = read(KEYS.BOOKINGS, []);
    var next = list.map(function(b){ return b.id===id ? Object.assign({}, b, {status:'cancelled'}) : b; });
    var res = write(KEYS.BOOKINGS, next);
    return res.error ? { data:null, error:res.error } : { data:next, error:null };
  }
  function getMember() { return { data: read(KEYS.MEMBER, DEFAULT_MEMBER), error:null }; }
  function updateMember(patch) {
    var member = Object.assign({}, read(KEYS.MEMBER, DEFAULT_MEMBER), patch);
    var res = write(KEYS.MEMBER, member);
    return res.error ? { data:null, error:res.error } : { data:member, error:null };
  }
  function getCard() { return { data: read(KEYS.CARD, DEFAULT_CARD), error:null }; }
  function deductCredits(n) {
    var card = read(KEYS.CARD, DEFAULT_CARD);
    card.credits = Math.max(0, card.credits - n);
    var res = write(KEYS.CARD, card);
    return res.error ? { data:null, error:res.error } : { data:card, error:null };
  }
  function renewCard(plan) {
    var card = read(KEYS.CARD, DEFAULT_CARD);
    card.planName = plan.name;
    card.credits = card.credits + plan.credits;
    card.totalCredits = card.totalCredits + plan.credits;
    var today = new Date();
    var expire = new Date(today.getTime() + parseInt(plan.validity,10)*24*60*60*1000);
    card.expireDate = formatDate(expire);
    var res = write(KEYS.CARD, card);
    return res.error ? { data:null, error:res.error } : { data:card, error:null };
  }
  function listCoupons() { return { data: read(KEYS.COUPONS, INITIAL_COUPONS), error:null }; }
  function useCoupon(id) {
    var list = read(KEYS.COUPONS, INITIAL_COUPONS);
    var next = list.map(function(c){ return c.id===id ? Object.assign({}, c, {used:true}) : c; });
    var res = write(KEYS.COUPONS, next);
    return res.error ? { data:null, error:res.error } : { data:next, error:null };
  }
  function getCourseReviews(courseId) { return REVIEWS.filter(function(r){ return r.courseId===courseId; }); }

  return {
    KEYS:KEYS, COURSES:COURSES, TRAINERS:TRAINERS, PRIVATE_PLANS:PRIVATE_PLANS,
    RENEW_PLANS:RENEW_PLANS, REVIEWS:REVIEWS,
    listBookings:listBookings, addBooking:addBooking, cancelBooking:cancelBooking,
    getMember:getMember, updateMember:updateMember, getCard:getCard, deductCredits:deductCredits,
    renewCard:renewCard, listCoupons:listCoupons, useCoupon:useCoupon, getCourseReviews:getCourseReviews,
  };
});
