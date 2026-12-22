/* 禅悦 · 瑜伽普拉提 - H5 网页版主应用 */
(function(){
  'use strict';
  var S = window.Store;

  /* ---------- 工具 ---------- */
  function fmt(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function buildDates(){
    var arr=[], now=new Date(), w=['周日','周一','周二','周三','周四','周五','周六'];
    for(var i=0;i<7;i++){
      var d=new Date(now.getTime()+i*86400000);
      arr.push({ week:i===0?'今天':i===1?'明天':w[d.getDay()], day:(d.getMonth()+1)+'/'+d.getDate(), dow:d.getDay(), full:fmt(d) });
    }
    return arr;
  }
  function greeting(){
    var h=new Date().getHours();
    return h<6?'夜深了':h<11?'早上好':h<14?'中午好':h<18?'下午好':'晚上好';
  }
  var toastTimer=null;
  function toast(msg){
    var box=document.getElementById('toastbox');
    box.innerHTML='<div class="toast">'+msg+'</div>';
    clearTimeout(toastTimer);
    toastTimer=setTimeout(function(){ box.innerHTML=''; },2000);
  }

  /* ---------- 全局状态 ---------- */
  var state={
    view:'home', stack:[], tab:'home',
    dates:buildDates(), selDate:0,
    fType:'全部', fLevel:'全部', fTeacher:'全部',
    detailCourse:null, detailDate:0, cName:'', cPhone:'', cErr:'',
    spec:'全部', detailTrainer:null, pp:null, ppDate:0, ppSlot:-1, tName:'', tPhone:'', tErr:'',
    plan:null, coupon:null, submitting:false,
    bookTab:'upcoming',
    resultBooking:null, renewResult:null
  };

  var VIEW_META={
    'course-detail':{title:'课程详情'}, 'trainer-detail':{title:'私教详情'},
    'renewal':{title:'续费优惠'}, 'my-bookings':{title:'我的预约'},
    'booking-result':{title:'预约结果'}, 'renewal-result':{title:'续费结果'}
  };
  var MAIN=['home','course','trainer','member'];

  /* ---------- 导航 ---------- */
  function go(view,opts){
    if(state.view!==view) state.stack.push(state.view);
    state.view=view;
    if(opts) Object.keys(opts).forEach(function(k){ state[k]=opts[k]; });
    render(); window.scrollTo(0,0);
  }
  function back(){
    var prev=state.stack.pop();
    state.view=prev||'home';
    render(); window.scrollTo(0,0);
  }
  function switchTab(tab){
    state.stack=[]; state.view=tab; state.tab=tab;
    render(); window.scrollTo(0,0);
  }
  function setField(k,v){ state[k]=v; }

  /* ---------- 顶部栏 / TabBar ---------- */
  function topbar(){
    if(MAIN.indexOf(state.view)>=0){
      return '<div class="topbar"><div class="brand-mark">禅</div><span class="tb-name">禅悦 · 瑜伽普拉提</span></div>';
    }
    var m=VIEW_META[state.view]||{title:''};
    return '<div class="topbar"><span class="tb-back" data-act="back">‹</span><span class="tb-title">'+m.title+'</span></div>';
  }
  function tabbar(){
    var tabs=[['home','🏠','首页'],['course','📅','约课'],['trainer','💪','私教'],['member','👤','我的']];
    var h='<div class="tabbar">';
    tabs.forEach(function(t){
      h+='<div class="tab '+(state.tab===t[0]?'active':'')+'" data-act="tab" data-tab="'+t[0]+'"><span class="tab-ico">'+t[1]+'</span><span class="tab-txt">'+t[2]+'</span></div>';
    });
    return h+'</div>';
  }
  function dateStrip(selected,act){
    var h='<div class="date-list">';
    state.dates.forEach(function(d,i){
      h+='<div class="date-item '+(selected===i?'active':'')+'" data-act="'+act+'" data-index="'+i+'"><span class="date-week">'+d.week+'</span><span class="date-day">'+d.day+'</span></div>';
    });
    return h+'</div>';
  }

  /* ---------- 首页 ---------- */
  function viewHome(){
    var member=S.getMember().data, card=S.getCard().data;
    var entries=[
      {icon:'📅',title:'预约课程',desc:'团课约课',color:'#2F6B5A',path:'course'},
      {icon:'💪',title:'私教服务',desc:'一对一',color:'#C9A063',path:'trainer'},
      {icon:'🎁',title:'续费优惠',desc:'超值好礼',color:'#A67C9E',path:'renewal'},
      {icon:'🎫',title:'我的预约',desc:'查看课程',color:'#6E8E7E',path:'my-bookings'},
    ];
    var h='<div class="page">';
    h+='<div class="hero"><div class="hero-deco hero-deco-1"></div><div class="hero-deco hero-deco-2"></div>'+
       '<div class="hero-top"><div class="brand-mark">禅</div><div><span class="brand-name">禅悦 · 瑜伽普拉提</span><span class="brand-slogan">ZEN YOGA & PILATES · 遇见更好的自己</span></div></div>'+
       '<div class="hero-greet">'+greeting()+'，'+member.name+' 🌿</div><div class="hero-sub">在呼吸之间，找回身体的平衡与力量</div></div>';
    h+='<div class="member-card" data-act="tab" data-tab="member"><div class="mc-shine"></div>'+
       '<div class="mc-top"><span class="mc-level">'+card.planName+' · '+member.level+'</span><span class="mc-no">'+card.cardNo+'</span></div>'+
       '<div class="mc-body"><div><span class="mc-num">'+card.credits+'</span><span class="mc-unit">剩余课时</span></div><div class="mc-vline"></div>'+
       '<div><span class="mc-label">有效期至</span><span class="mc-date">'+card.expireDate+'</span></div></div>'+
       '<div class="mc-foot"><span>查看续费优惠与会员权益</span><span class="mc-arrow">›</span></div></div>';
    h+='<div class="quick-grid">';
    entries.forEach(function(e){
      h+='<div class="quick-item" data-act="entry" data-path="'+e.path+'"><div class="quick-icon" style="background:'+e.color+'18;color:'+e.color+'">'+e.icon+'</div><span class="quick-title">'+e.title+'</span><span class="quick-desc">'+e.desc+'</span></div>';
    });
    h+='</div>';
    h+='<div class="section-head"><div><span class="section-title">今日推荐</span><span class="section-sub"> · 为你精选</span></div><span class="section-more" data-act="tab" data-tab="course">查看全部 ›</span></div>';
    h+='<div class="featured-list">';
    S.COURSES.slice(0,3).forEach(function(c){
      h+='<div class="featured-card" data-act="courseDetail" data-id="'+c.id+'"><div class="fc-cover" style="background:linear-gradient(135deg,'+c.color+'22,'+c.color+'55)"><span class="fc-emoji">'+c.emoji+'</span><span class="fc-badge">'+c.type+'</span></div>'+
         '<div class="fc-info"><div class="fc-title-row"><span class="fc-name">'+c.name+'</span><span class="fc-level">'+c.level+'</span></div>'+
         '<span class="fc-meta">'+c.time+' · '+c.duration+'分钟 · '+c.teacher+'老师</span>'+
         '<div class="fc-bottom"><span class="fc-spots">剩余 '+(c.spots-c.booked)+' 席</span><span class="fc-credits">'+c.credits+' 课时</span></div></div></div>';
    });
    h+='</div>';
    h+='<div class="philosophy"><span class="phil-quote">“ 让每一次练习，都成为与自己的温柔对话 ”</span><span class="phil-sign">— 禅悦瑜伽普拉提</span></div>';
    return h+'</div>';
  }

  /* ---------- 约课 ---------- */
  function displayCourses(){
    var dow=state.dates[state.selDate].dow;
    return S.COURSES.filter(function(c){
      if(c.weekdays.indexOf(dow)<0) return false;
      if(state.fType!=='全部'&&c.type!==state.fType) return false;
      if(state.fLevel!=='全部'&&c.level!==state.fLevel) return false;
      if(state.fTeacher!=='全部'&&c.teacher!==state.fTeacher) return false;
      return true;
    });
  }
  function chips(list,active,act){
    return list.map(function(v){ return '<span class="filter-chip '+(active===v?'active':'')+'" data-act="'+act+'" data-val="'+v+'">'+v+'</span>'; }).join('');
  }
  function viewCourse(){
    var teachers=['全部'].concat(S.COURSES.map(function(c){return c.teacher;}).filter(function(v,i,a){return a.indexOf(v)===i;}));
    var list=displayCourses();
    var h='<div class="page">';
    h+='<div class="course-hero"><div><span class="ch-title">探索课程</span><span class="ch-sub">按日期找到属于你的那一节</span></div><span class="ch-emoji">🧘</span></div>';
    h+='<div class="date-bar">'+dateStrip(state.selDate,'date')+'</div>';
    h+='<div class="filter-panel">';
    h+='<div class="filter-row"><span class="filter-label">类型</span><div class="filter-chips">'+chips(['全部','瑜伽','普拉提'],state.fType,'setType')+'</div></div>';
    h+='<div class="filter-row"><span class="filter-label">难度</span><div class="filter-chips">'+chips(['全部','初级','中级','高级'],state.fLevel,'setLevel')+'</div></div>';
    h+='<div class="filter-row"><span class="filter-label">老师</span><div class="filter-chips">'+chips(teachers,state.fTeacher,'setTeacher')+'</div></div>';
    h+='</div>';
    h+='<div class="result-head"><span class="result-count">'+state.dates[state.selDate].week+' · '+list.length+' 节课程</span><span class="result-reset" data-act="resetFilters">重置筛选</span></div>';
    if(list.length){
      h+='<div class="timeline">';
      list.forEach(function(c){
        var full=c.booked>=c.spots, pct=Math.min(100,c.booked*100/c.spots);
        h+='<div class="tl-item"><div class="tl-rail"><div class="tl-dot" style="background:'+c.color+'"></div><div class="tl-line"></div></div>'+
           '<div class="tl-card" data-act="courseDetail" data-id="'+c.id+'"><div class="tl-time">'+c.time+' <span class="tl-dur">· '+c.duration+'分钟</span></div>'+
           '<div class="tl-body"><div class="tl-cover" style="background:linear-gradient(140deg,'+c.color+'20,'+c.color+'60)"><span class="tl-emoji">'+c.emoji+'</span></div>'+
           '<div class="tl-main"><div class="tl-title-row"><span class="tl-name">'+c.name+'</span><span class="tl-status '+(full?'full':'')+'">'+(full?'已满':'可约')+'</span></div>'+
           '<span class="tl-teacher">'+c.teacher+' 老师 · '+c.room+'</span><div class="tl-meta"><span class="tl-rating">★ '+c.rating+'</span><span class="tl-level">'+c.level+'</span><span class="tl-credits">'+c.credits+' 课时</span></div></div></div>'+
           '<div class="tl-foot"><div class="tl-spots"><div class="tl-spots-bar"><div class="tl-spots-fill" style="width:'+pct+'%;background:'+c.color+'"></div></div><span class="tl-spots-text">剩余 '+(c.spots-c.booked)+' / '+c.spots+' 席</span></div>'+
           '<span class="tl-btn '+(full?'disabled':'')+'">'+(full?'已约满':'去预约 ›')+'</span></div></div></div>';
      });
      h+='</div>';
    }else{
      h+='<div class="state-box"><span class="state-icon">🗓️</span><span class="state-title">这天暂无匹配的课程</span><span class="state-desc">换个日期或调整筛选条件试试</span><button class="btn-ghost" data-act="resetFilters" style="margin-top:18px">重置筛选</button></div>';
    }
    return h+'</div>';
  }

  /* ---------- 课程详情 ---------- */
  function viewCourseDetail(){
    var c=state.detailCourse;
    var teacher=S.TRAINERS.find(function(t){return t.id===c.teacherId;});
    var reviews=S.getCourseReviews(c.id);
    var h='<div class="page">';
    h+='<div class="detail-hero" style="background:linear-gradient(140deg,'+c.color+'18,'+c.color+'55)"><span class="dh-emoji">'+c.emoji+'</span><div class="dh-tags"><span class="tag tag-green">'+c.type+'</span><span class="tag tag-gray">'+c.level+'</span></div></div>';
    h+='<div class="card info-card"><div class="ic-title-row"><span class="ic-name">'+c.name+'</span><span class="ic-rating"><span class="ic-star">★</span> '+c.rating+'</span></div>'+
       '<span class="ic-desc">'+c.desc+'</span><div class="ic-stats">'+
       '<div class="ic-stat"><span class="ic-stat-val">'+c.duration+'′</span><span class="ic-stat-label">课程时长</span></div>'+
       '<div class="ic-stat"><span class="ic-stat-val">'+c.credits+'</span><span class="ic-stat-label">消耗课时</span></div>'+
       '<div class="ic-stat"><span class="ic-stat-val">'+(c.spots-c.booked)+'</span><span class="ic-stat-label">剩余名额</span></div></div>'+
       '<div class="ic-meta"><span>🕐 '+c.time+'</span><span>📅 '+c.weekday+'</span><span>📍 '+c.room+'</span></div></div>';
    if(teacher){
      h+='<div class="section-head"><span class="section-title">授课教练</span><span class="section-more" data-act="goTeacher" data-id="'+teacher.id+'">查看主页 ›</span></div>';
      h+='<div class="card teacher-card" data-act="goTeacher" data-id="'+teacher.id+'"><div class="tc-avatar-sm" style="background:linear-gradient(140deg,'+teacher.color+'22,'+teacher.color+'66)">'+teacher.emoji+'</div>'+
         '<div class="tc-info"><div class="tc-name-row"><span class="tc-name">'+teacher.name+'</span><span class="tc-title">'+teacher.title+'</span></div><span class="tc-meta">'+teacher.years+' 年教龄 · 服务 '+teacher.students+'+ 学员</span></div><span class="tc-arrow">›</span></div>';
    }
    h+='<div class="section-head"><span class="section-title">学员评价</span><span class="section-sub"> · '+c.reviews+' 条</span></div>';
    if(reviews.length){
      h+='<div class="card">';
      reviews.forEach(function(r){
        h+='<div class="review-item"><div class="rv-avatar">'+r.avatar+'</div><div class="rv-body"><div class="rv-head"><span class="rv-user">'+r.user+'</span><span class="rv-rating">★ '+r.rating+'.0</span></div><span class="rv-text">'+r.text+'</span><span class="rv-date">'+r.date+'</span></div></div>';
      });
      h+='</div>';
    }else{
      h+='<div class="card" style="text-align:center;color:var(--ink-3);font-size:12px;padding:22px">暂无评价，成为第一个评价的同学吧～</div>';
    }
    h+='<div class="section-head"><span class="section-title">预约信息</span></div>';
    h+='<div class="card form-card"><span class="form-label">选择上课日期</span><div class="date-scroll">'+dateStrip(state.detailDate,'cDate')+'</div>'+
       '<span class="form-hint">课程时间：'+c.weekday+' · '+c.time+'</span>'+
       '<div class="form-field"><span class="form-label">预约人姓名</span><input class="form-input" placeholder="请输入姓名" maxlength="20" value="'+state.cName+'" oninput="App.setField(\'cName\',this.value)"></div>'+
       '<div class="form-field"><span class="form-label">联系手机号</span><input class="form-input" type="number" placeholder="请输入 11 位手机号" maxlength="11" value="'+state.cPhone+'" oninput="App.setField(\'cPhone\',this.value)"></div>'+
       (state.cErr?'<div class="form-error">'+state.cErr+'</div>':'')+'</div>';
    h+='<div class="book-bar"><div class="book-cost"><span class="book-cost-num">'+c.credits+'</span><span class="book-cost-label"> 课时 / 人</span></div><button class="btn-primary book-submit" data-act="submitCourse">确认预约</button></div>';
    return h+'</div>';
  }

  /* ---------- 私教列表 ---------- */
  function displayTrainers(){
    if(state.spec==='全部') return S.TRAINERS;
    return S.TRAINERS.filter(function(t){ return t.specialties.indexOf(state.spec)>=0; });
  }
  function viewTrainer(){
    var specs=['全部'].concat(S.TRAINERS.reduce(function(a,t){ return a.concat(t.specialties); },[]).filter(function(v,i,a){return a.indexOf(v)===i;}));
    var list=displayTrainers();
    var h='<div class="page">';
    h+='<div class="trainer-hero"><div><span class="th-title">明星私教</span><span class="th-sub">专业陪伴，让每一步都更有效</span></div></div>';
    h+='<div class="pt-banner"><div class="ptb-deco">✨</div><div class="ptb-content"><span class="ptb-title">专属私教 · 定制你的蜕变</span><span class="ptb-desc">一对一指导，精准高效达成目标</span></div></div>';
    h+='<div class="spec-bar"><div class="spec-list">'+specs.map(function(v){return '<span class="spec-chip '+(state.spec===v?'active':'')+'" data-act="spec" data-val="'+v+'">'+v+'</span>';}).join('')+'</div></div>';
    h+='<div class="section-head"><span class="section-title">我们的教练团队</span><span class="section-sub"> · '+list.length+' 位</span></div>';
    h+='<div class="trainer-list">';
    list.forEach(function(t){
      h+='<div class="trainer-card" data-act="trainerDetail" data-id="'+t.id+'"><div class="tc-avatar" style="background:linear-gradient(140deg,'+t.color+'22,'+t.color+'66)"><span class="tc-emoji">'+t.emoji+'</span><span class="tc-years">'+t.years+'年教龄</span></div>'+
         '<div class="tc-body"><div class="tc-head-row"><div><span class="tc-name">'+t.name+'</span><span class="tc-en">'+t.enName+'</span></div><div class="tc-rating"><span class="tc-star">★</span><span class="tc-rating-num">'+t.rating+'</span></div></div>'+
         '<span class="tc-title">'+t.title+'</span><div class="tc-tags">'+t.specialties.map(function(sp){return '<span class="tag tag-green">'+sp+'</span>';}).join('')+'</div>'+
         '<div class="tc-foot"><span class="tc-price"><span class="tc-price-num">¥'+t.price+'</span><span class="tc-price-unit">/节起</span></span><span class="tc-more">预约私教 ›</span></div></div></div>';
    });
    h+='</div><div class="trainer-note">💬 想找到最适合你的教练？可到店进行免费体态评估</div>';
    return h+'</div>';
  }

  /* ---------- 私教详情 ---------- */
  function viewTrainerDetail(){
    var t=state.detailTrainer;
    var h='<div class="page">';
    h+='<div class="td-hero" style="background:linear-gradient(150deg,'+t.color+'20,'+t.color+'60)"><div class="td-avatar"><span class="td-emoji">'+t.emoji+'</span></div></div>';
    h+='<div class="card td-profile"><span class="tdp-name">'+t.name+'</span><span class="tdp-en">'+t.enName+'</span>'+
       '<div class="tdp-title-row"><span class="tag tag-green">'+t.title+'</span><span class="tdp-rating">★ '+t.rating+'</span></div>'+
       '<div class="tdp-stats"><div class="tdp-stat"><span class="tdp-stat-val">'+t.years+'</span><span class="tdp-stat-label">年教龄</span></div>'+
       '<div class="tdp-stat"><span class="tdp-stat-val">'+t.students+'+</span><span class="tdp-stat-label">服务学员</span></div>'+
       '<div class="tdp-stat"><span class="tdp-stat-val">¥'+t.price+'</span><span class="tdp-stat-label">私教 / 节起</span></div></div></div>';
    h+='<div class="section-head"><span class="section-title">擅长领域</span></div><div class="card"><div class="specialty-tags">'+t.specialties.map(function(s){return '<span class="spec-tag">'+s+'</span>';}).join('')+'</div></div>';
    h+='<div class="section-head"><span class="section-title">教练简介</span></div><div class="card intro-card"><span class="intro-text">'+t.intro+'</span><div class="private-intro"><span class="pi-label">私教特色</span><span class="pi-text">'+t.privateIntro+'</span></div></div>';
    h+='<div class="section-head"><span class="section-title">资质认证</span></div><div class="card">'+t.certs.map(function(c){return '<div class="cert-item"><span class="cert-icon">✓</span><span>'+c+'</span></div>';}).join('')+'</div>';
    h+='<div class="section-head"><span class="section-title">选择私教套餐</span></div>';
    S.PRIVATE_PLANS.forEach(function(p){
      h+='<div class="plan-item '+(state.pp&&state.pp.id===p.id?'selected':'')+'" data-act="privatePlan" data-id="'+p.id+'">'+
         (p.badge?'<span class="plan-badge" style="position:absolute;top:0;right:12px;font-size:9px;background:linear-gradient(135deg,#D4AE72,#B98C4B);color:#fff;padding:2px 8px;border-radius:0 0 6px 6px">'+p.badge+'</span>':'')+
         '<div class="plan-info"><span class="plan-name">'+p.name+'</span><span class="plan-desc">'+p.desc+'</span></div>'+
         '<div class="plan-price"><span class="plan-price-num">¥'+p.price+'</span><span class="plan-price-unit">'+p.unit+'</span></div>'+
         (state.pp&&state.pp.id===p.id?'<span class="plan-check">✓</span>':'')+'</div>';
    });
    h+='<div class="section-head"><span class="section-title">选择上课时间</span></div>';
    h+='<div class="card time-card"><span class="form-label">日期</span><div class="date-scroll">'+dateStrip(state.ppDate,'tDate')+'</div>'+
       '<span class="form-label slot-label">时段</span><div class="slot-grid">'+t.slots.map(function(s,i){return '<div class="slot-item '+(state.ppSlot===i?'active':'')+'" data-act="slot" data-index="'+i+'">'+s+'</div>';}).join('')+'</div></div>';
    h+='<div class="section-head"><span class="section-title">预约信息</span></div>';
    h+='<div class="card form-card">'+
       '<div class="form-field"><span class="form-label">预约人姓名</span><input class="form-input" placeholder="请输入姓名" maxlength="20" value="'+state.tName+'" oninput="App.setField(\'tName\',this.value)"></div>'+
       '<div class="form-field"><span class="form-label">联系手机号</span><input class="form-input" type="number" placeholder="请输入 11 位手机号" maxlength="11" value="'+state.tPhone+'" oninput="App.setField(\'tPhone\',this.value)"></div>'+
       (state.tErr?'<div class="form-error">'+state.tErr+'</div>':'')+'</div>';
    h+='<div class="td-bar"><div class="td-bar-info"><span class="td-bar-price">¥'+(state.pp?state.pp.price:0)+'</span><span class="td-bar-sub">'+(state.pp?state.pp.name:'请选择套餐')+'</span></div><button class="btn-primary td-book-btn" data-act="submitPrivate">确认预约</button></div>';
    return h+'</div>';
  }

  /* ---------- 会员中心 ---------- */
  function viewMember(){
    var member=S.getMember().data, card=S.getCard().data;
    var bookings=S.listBookings().data.filter(function(b){return b.status==='booked';});
    var groups=[
      [{icon:'🎫',text:'我的预约',path:'my-bookings'},{icon:'🎁',text:'续费优惠',path:'renewal'},{icon:'📅',text:'约课日历',path:'course'}],
      [{icon:'💪',text:'私教服务',path:'trainer'},{icon:'🏠',text:'回到首页',path:'home'}]
    ];
    var h='<div class="page">';
    h+='<div class="member-hero"><div class="mh-deco"></div><div class="mh-user"><div class="mh-avatar">'+(member.avatarText||'?')+'</div><div><span class="mh-name">'+(member.name||'未设置昵称')+'</span><span class="mh-level">'+member.level+'</span></div></div><span class="mh-joined">加入禅悦 · '+member.joinDate+'</span></div>';
    h+='<div class="card overview-card"><div class="ov-item" data-act="tab" data-tab="member"><span class="ov-num">'+card.credits+'</span><span class="ov-label">剩余课时</span></div>'+
       '<div class="ov-item" data-act="entry" data-path="my-bookings"><span class="ov-num">'+bookings.length+'</span><span class="ov-label">待上课程</span></div>'+
       '<div class="ov-item"><span class="ov-num">'+member.points+'</span><span class="ov-label">积分</span></div></div>';
    h+='<div class="member-card-strip" data-act="entry" data-path="renewal"><div><span class="mcs-label">我的会员卡</span><span class="mcs-plan">'+card.planName+' · 有效期至 '+card.expireDate+'</span></div><span class="mcs-btn">续费 ›</span></div>';
    h+='<div class="menu-groups">';
    groups.forEach(function(g){
      h+='<div class="menu-group">';
      g.forEach(function(it){
        var act=MAIN.indexOf(it.path)>=0?'tab':'entry';
        h+='<div class="menu-item" data-act="'+act+'" data-path="'+it.path+'"><span class="mi-icon">'+it.icon+'</span><span class="mi-text">'+it.text+'</span><span class="mi-arrow">›</span></div>';
      });
      h+='</div>';
    });
    h+='</div><div class="member-footer">禅悦 · 瑜伽普拉提　|　遇见更好的自己</div>';
    return h+'</div>';
  }

  /* ---------- 续费 ---------- */
  function viewRenewal(){
    var card=S.getCard().data, coupons=S.listCoupons().data;
    var pct=Math.min(100,Math.round(card.credits/card.totalCredits*100));
    var h='<div class="page">';
    h+='<div class="promo-banner"><div class="pb-deco">🎁</div><div class="pb-content"><span class="pb-tag">限时续费季</span><span class="pb-title">续费即享 · 多重好礼</span><span class="pb-desc">最高立省 ¥2500，再赠私教课</span></div></div>';
    h+='<div class="current-card"><div class="cc-row"><span class="cc-label">当前会员卡</span><span class="cc-plan">'+card.planName+'</span></div>'+
       '<div class="cc-bar-bg"><div class="cc-bar-fill" style="width:'+pct+'%"></div></div>'+
       '<div class="cc-row cc-row-sub"><span>剩余 '+card.credits+' 课时</span><span>有效期至 '+card.expireDate+'</span></div></div>';
    h+='<div class="section-head"><span class="section-title">选择续费套餐</span><span class="section-sub"> · 越超值</span></div><div class="plan-list">';
    S.RENEW_PLANS.forEach(function(p){
      h+='<div class="plan-card '+(state.plan&&state.plan.id===p.id?'selected':'')+'" data-act="renewPlan" data-id="'+p.id+'">'+
         (p.badge?'<span class="plan-badge">'+p.badge+'</span>':'')+
         '<div class="plan-head"><span class="plan-name">'+p.name+'</span><span class="plan-valid">'+p.validity+'</span></div>'+
         '<div class="plan-price-row"><span class="plan-currency">¥</span><span class="plan-price">'+p.price+'</span><span class="plan-unit">'+p.unit+'</span><span class="plan-original">¥'+p.original+'</span></div>'+
         '<div class="plan-divider"></div><div class="plan-benefits">'+p.benefits.map(function(b){return '<div class="plan-benefit"><span class="pb-check">✓</span><span>'+b+'</span></div>';}).join('')+'</div>'+
         (state.plan&&state.plan.id===p.id?'<span class="plan-check">✓ 已选择</span>':'')+'</div>';
    });
    h+='</div>';
    h+='<div class="section-head"><span class="section-title">我的优惠券</span><span class="section-sub"> · 选一张</span></div><div class="coupon-list">';
    coupons.forEach(function(c){
      h+='<div class="coupon-item '+(state.coupon===c.id?'selected':'')+' '+(c.used?'used':'')+'" data-act="coupon" data-id="'+c.id+'">'+
         '<div class="coupon-left"><span class="coupon-amount"><span class="coupon-yen">¥</span>'+c.amount+'</span><span class="coupon-cond">'+c.condition+'</span></div>'+
         '<div class="coupon-right"><span class="coupon-name">'+c.name+'</span><span class="coupon-expire">有效期至 '+c.expire+'</span></div>'+
         (state.coupon===c.id?'<span class="coupon-check">✓</span>':'')+(c.used?'<span class="coupon-used">已使用</span>':'')+'</div>';
    });
    h+='</div>';
    var finalPrice=0, discount=0;
    if(state.plan){
      finalPrice=state.plan.price;
      if(state.coupon){
        var cp=coupons.find(function(x){return x.id===state.coupon;});
        if(cp&&!cp.used){ discount=Math.min(cp.amount,finalPrice); finalPrice=Math.max(0,finalPrice-cp.amount); }
      }
    }
    h+='<div class="renew-bar"><div class="rb-price"><span class="rb-label">实付</span><span class="rb-currency">¥</span><span class="rb-num">'+finalPrice+'</span>'+(discount>0?'<span class="rb-discount">已省 ¥'+discount+'</span>':'')+'</div>'+
       '<button class="btn-gold rb-btn" data-act="submitRenew">'+(state.plan?'立即续费':'请选择套餐')+'</button></div>';
    return h+'</div>';
  }

  /* ---------- 我的预约 ---------- */
  function viewMyBookings(){
    var all=S.listBookings().data;
    var upcoming=all.filter(function(b){return b.status==='booked';});
    var history=all.filter(function(b){return b.status==='cancelled';});
    var list=state.bookTab==='upcoming'?upcoming:history;
    var h='<div class="page">';
    h+='<div class="mb-tabs"><div class="mb-tab '+(state.bookTab==='upcoming'?'active':'')+'" data-act="bookTab" data-tab="upcoming">待上课程 <span class="mb-tab-num">'+upcoming.length+'</span></div>'+
       '<div class="mb-tab '+(state.bookTab==='history'?'active':'')+'" data-act="bookTab" data-tab="history">历史记录 <span class="mb-tab-num">'+history.length+'</span></div></div>';
    if(list.length){
      h+='<div class="booking-list">';
      list.forEach(function(b){
        h+='<div class="booking-card"><div class="bc-head"><div class="bc-date"><span class="bc-date-day">'+b.dateLabel+'</span><span class="bc-date-time">'+(b.time||'')+'</span></div>'+
           '<div class="bc-info"><div class="bc-name-row"><span class="bc-type '+(b.type==='private'?'private':'')+'">'+(b.type==='private'?'私教':'团课')+'</span><span class="bc-name">'+b.courseName+'</span></div>'+
           '<span class="bc-meta">'+b.teacher+' 老师 · '+b.credits+' 课时</span></div>'+
           '<span class="bc-status '+(b.status==='cancelled'?'cancelled':'')+'">'+(b.status==='cancelled'?'已取消':'已预约')+'</span></div>'+
           '<div class="bc-divider"></div><div class="bc-foot"><span class="bc-no">编号 '+b.id+'</span>'+(b.status==='booked'?'<span class="bc-cancel" data-act="cancel" data-id="'+b.id+'">取消预约</span>':'')+'</div></div>';
      });
      h+='</div>';
    }else{
      var icon=state.bookTab==='upcoming'?'📅':'📋', title=state.bookTab==='upcoming'?'暂无待上课程':'暂无历史记录', desc=state.bookTab==='upcoming'?'快去约一节喜欢的课吧':'你取消的课程会显示在这里';
      h+='<div class="state-box"><span class="state-icon">'+icon+'</span><span class="state-title">'+title+'</span><span class="state-desc">'+desc+'</span>'+(state.bookTab==='upcoming'?'<button class="btn-primary" data-act="tab" data-tab="course" style="margin-top:18px">去约课</button>':'')+'</div>';
    }
    return h+'</div>';
  }

  /* ---------- 预约结果 ---------- */
  function viewBookingResult(){
    var b=state.resultBooking;
    if(!b) return '<div class="page"><div class="state-box"><span class="state-icon">😔</span><span class="state-title">预约未成功</span><span class="state-desc">请返回课程列表重新尝试</span></div><div class="result-actions"><button class="btn-primary action-btn" data-act="tab" data-tab="course">重新选课</button></div></div>';
    var h='<div class="page">';
    h+='<div class="result-top"><div class="result-icon success">✓</div><span class="result-title">预约成功</span><span class="result-desc">我们已为你预留席位，记得准时赴约哦</span></div>';
    h+='<div class="card ticket-card"><div class="ticket-stub"><span class="ts-emoji">'+(b.type==='private'?'💪':'🧘‍♀️')+'</span></div><div class="ticket-body">'+
       '<div class="ticket-row"><span class="ticket-label">课程</span><span class="ticket-value">'+b.courseName+'</span></div>'+
       '<div class="ticket-row"><span class="ticket-label">时间</span><span class="ticket-value">'+b.dateLabel+' '+(b.time||'')+'</span></div>'+
       '<div class="ticket-row"><span class="ticket-label">老师</span><span class="ticket-value">'+b.teacher+' 老师</span></div>'+
       '<div class="ticket-row"><span class="ticket-label">预约人</span><span class="ticket-value">'+b.attendee+' · '+b.phone+'</span></div>'+
       '<div class="ticket-row"><span class="ticket-label">消耗</span><span class="ticket-value gold">'+b.credits+' 课时</span></div></div>'+
       '<div class="ticket-divider"></div><div class="ticket-no">预约编号 '+b.id+'</div></div>';
    h+='<div class="tips-card"><span class="tips-title">温馨提示</span><span class="tips-line">· 请提前 10 分钟到场签到</span><span class="tips-line">· 开课前 2 小时可免费取消</span><span class="tips-line">· 穿着舒适的运动服饰更佳</span></div>';
    h+='<div class="result-actions"><button class="btn-ghost action-btn" data-act="entry" data-path="my-bookings">查看我的预约</button><button class="btn-primary action-btn" data-act="tab" data-tab="home">回到首页</button></div>';
    return h+'</div>';
  }

  /* ---------- 续费结果 ---------- */
  function viewRenewalResult(){
    var r=state.renewResult;
    if(!r||!r.success) return '<div class="page"><div class="state-box"><span class="state-icon">😔</span><span class="state-title">续费未完成</span><span class="state-desc">请返回续费页重新尝试</span></div><div class="rr-actions"><button class="btn-primary action-btn" data-act="tab" data-tab="home">回到首页</button></div></div>';
    var h='<div class="page">';
    h+='<div class="rr-top"><div class="rr-icon">🎉</div><span class="rr-title">续费成功</span><span class="rr-desc">感谢你的信任，新的一年继续一起练习吧</span></div>';
    h+='<div class="card rr-receipt"><div class="rr-row"><span class="rr-label">套餐</span><span class="rr-value">'+r.plan+'</span></div>'+
       '<div class="rr-row"><span class="rr-label">新增课时</span><span class="rr-value gold">+'+r.credits+' 课时</span></div>'+
       '<div class="rr-row"><span class="rr-label">实付金额</span><span class="rr-value">¥'+r.price+'</span></div></div>';
    h+='<div class="rr-gift"><span class="rr-gift-title">🎁 你的专属礼遇已到账</span><span class="rr-gift-line">· 积分已自动累积</span><span class="rr-gift-line">· 可前往「我的」查看更新后的会员卡</span></div>';
    h+='<div class="rr-actions"><button class="btn-ghost action-btn" data-act="tab" data-tab="member">查看会员卡</button><button class="btn-primary action-btn" data-act="tab" data-tab="home">回到首页</button></div>';
    return h+'</div>';
  }

  /* ---------- 渲染分发 ---------- */
  function renderView(){
    switch(state.view){
      case 'home': return viewHome();
      case 'course': return viewCourse();
      case 'course-detail': return viewCourseDetail();
      case 'trainer': return viewTrainer();
      case 'trainer-detail': return viewTrainerDetail();
      case 'member': return viewMember();
      case 'renewal': return viewRenewal();
      case 'my-bookings': return viewMyBookings();
      case 'booking-result': return viewBookingResult();
      case 'renewal-result': return viewRenewalResult();
      default: return viewHome();
    }
  }
  function render(){
    var isMain=MAIN.indexOf(state.view)>=0;
    document.getElementById('root').innerHTML='<div class="app">'+topbar()+'<div id="pagecontent">'+renderView()+'</div>'+(isMain?tabbar():'')+'</div>';
  }

  /* ---------- 业务提交 ---------- */
  function valid(name,phone){
    if(!name||!name.trim()) return '请填写预约人姓名';
    if(!/^1\d{10}$/.test(phone||'')) return '请填写正确的 11 位手机号';
    return null;
  }
  function submitCourse(){
    var c=state.detailCourse, err=valid(state.cName,state.cPhone);
    var card=S.getCard().data;
    if(!err && card.credits<c.credits) err='剩余课时不足，请先续费';
    if(err){ state.cErr=err; render(); return; }
    state.cErr='';
    var d=state.dates[state.detailDate];
    var b=S.addBooking({ type:'group', courseId:c.id, courseName:c.name, teacher:c.teacher, teacherId:c.teacherId,
      credits:c.credits, dateLabel:d.week+' '+d.day, time:c.time, attendee:state.cName.trim(), phone:state.cPhone });
    S.deductCredits(c.credits);
    go('booking-result',{resultBooking:b.data});
  }
  function submitPrivate(){
    var t=state.detailTrainer, err=valid(state.tName,state.tPhone);
    if(!err&&!state.pp) err='请选择私教套餐';
    if(!err&&state.ppSlot<0) err='请选择上课时段';
    var card=S.getCard().data;
    if(!err&&card.credits<state.pp.sessions) err='剩余课时不足，请先续费';
    if(err){ state.tErr=err; render(); return; }
    state.tErr='';
    var d=state.dates[state.ppDate], slot=t.slots[state.ppSlot];
    var b=S.addBooking({ type:'private', courseName:t.name+' · 私教课（'+state.pp.name+'）', teacher:t.name,
      credits:state.pp.sessions, sessions:state.pp.sessions, price:state.pp.price, dateLabel:d.week+' '+d.day,
      time:slot, attendee:state.tName.trim(), phone:state.tPhone });
    S.deductCredits(state.pp.sessions);
    go('booking-result',{resultBooking:b.data});
  }
  function submitRenew(){
    if(!state.plan){ toast('请先选择续费套餐'); return; }
    var coupons=S.listCoupons().data;
    var cp=state.coupon?coupons.find(function(x){return x.id===state.coupon;}):null;
    var price=state.plan.price;
    var discount=(cp&&!cp.used)?Math.min(cp.amount,price):0;
    price=Math.max(0,price-discount);
    S.renewCard(state.plan);
    if(cp&&!cp.used) S.useCoupon(cp.id);
    S.updateMember({points:S.getMember().data.points+Math.round(price/10)});
    go('renewal-result',{renewResult:{success:true,plan:state.plan.name,credits:state.plan.credits,price:price}});
  }
  function cancelBooking(id){
    var b=S.listBookings().data.find(function(x){return x.id===id;});
    S.cancelBooking(id);
    if(b&&b.status==='booked') S.deductCredits(-b.credits);
    toast('已取消预约，课时已退回');
    render();
  }

  /* ---------- 事件委托 ---------- */
  document.addEventListener('click',function(e){
    var el=e.target.closest('[data-act]');
    if(!el) return;
    var act=el.getAttribute('data-act');
    var id=el.getAttribute('data-id');
    var val=el.getAttribute('data-val');
    var idx=parseInt(el.getAttribute('data-index'),10);
    var path=el.getAttribute('data-path');
    switch(act){
      case 'tab': switchTab(el.getAttribute('data-tab')); break;
      case 'back': back(); break;
      case 'entry':
        if(MAIN.indexOf(path)>=0) switchTab(path);
        else go(path);
        break;
      case 'date': state.selDate=idx; render(); break;
      case 'setType': state.fType=val; render(); break;
      case 'setLevel': state.fLevel=val; render(); break;
      case 'setTeacher': state.fTeacher=val; render(); break;
      case 'resetFilters': state.fType='全部'; state.fLevel='全部'; state.fTeacher='全部'; render(); break;
      case 'courseDetail':
        state.detailCourse=S.COURSES.find(function(c){return c.id===id;});
        state.detailDate=state.selDate; state.cErr='';
        go('course-detail'); break;
      case 'cDate': state.detailDate=idx; render(); break;
      case 'goTeacher':
        state.detailTrainer=S.TRAINERS.find(function(t){return t.id===id;});
        state.pp=null; state.ppSlot=-1; state.tErr='';
        go('trainer-detail'); break;
      case 'spec': state.spec=val; render(); break;
      case 'trainerDetail':
        state.detailTrainer=S.TRAINERS.find(function(t){return t.id===id;});
        state.pp=null; state.ppSlot=-1; state.tErr='';
        go('trainer-detail'); break;
      case 'privatePlan': state.pp=S.PRIVATE_PLANS.find(function(p){return p.id===id;}); render(); break;
      case 'tDate': state.ppDate=idx; render(); break;
      case 'slot': state.ppSlot=idx; render(); break;
      case 'renewPlan': state.plan=S.RENEW_PLANS.find(function(p){return p.id===id;}); render(); break;
      case 'coupon': state.coupon=(state.coupon===id?null:id); render(); break;
      case 'bookTab': state.bookTab=el.getAttribute('data-tab'); render(); break;
      case 'cancel': cancelBooking(id); break;
      case 'submitCourse': submitCourse(); break;
      case 'submitPrivate': submitPrivate(); break;
      case 'submitRenew': submitRenew(); break;
    }
  });

  render();

  window.App={ setField:setField, state:state, render:render, go:go };
})();
