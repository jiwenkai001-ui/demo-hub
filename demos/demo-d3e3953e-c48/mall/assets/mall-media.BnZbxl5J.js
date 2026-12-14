const t="/media".trim().replace(/\/+$/,"");function e(e){return!t||!e||e.startsWith("/")||e.split("/").includes("..")?"":t+"/"+e}export{e as m};
