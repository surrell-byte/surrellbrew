node -e "
let p=require('./package.json');
p.scripts.build='npm run build-game -- memory-match';
p.scripts['build-game']='node scripts/build-game.mjs';
p.scripts.serve='npx serve site/public';
require('fs').writeFileSync('package.json', JSON.stringify(p,null,2));
"
