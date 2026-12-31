# preview build of the working copy -> scratchpad/v3/site
S=/tmp/claude-0/s/673366630951/scratchpad; R=/home/user/keeganbeckstrom-cu/cleary-pdp-s; cd $R
[ pdp_build -nt builder/main.blood ] || (cd builder && ~/.blood/bin/blood build -o ../pdp_build)
mkdir -p $S/v3; cp "app/index Cleary.html" /dev/null
SRC=$S/v3/src; rm -rf $SRC; mkdir -p $SRC; cp -r $R/. $SRC/ 2>/dev/null; rm -rf $SRC/.git; cp "app/index Cleary.html" "$SRC/index Cleary.html"
./pdp_build $SRC static $S/v3/site $S/tools/node_modules/.bin/esbuild
