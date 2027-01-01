cd /tmp/wk; export PULSE_SERVER=none
(LARG=844 ALT=390 CEL=1 setsid nohup xvfb-run -a -s "-screen 0 1600x1000x24" python3.12 vivo.py 9101 /tmp/wk/pcel > cel.log 2>&1 &)
(LARG=${PCL:-1366} ALT=${PCA:-700} CEL=0 setsid nohup xvfb-run -a -s "-screen 0 1600x1000x24" python3.12 vivo.py 9102 /tmp/wk/ppc > pc.log 2>&1 &)
sleep 5
