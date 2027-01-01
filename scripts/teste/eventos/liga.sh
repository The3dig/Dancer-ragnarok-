cd /tmp/wk
export GALLIUM_OVERRIDE_CPU_CAPS=avx WEBKIT_DISABLE_DMABUF_RENDERER=1 LP_NUM_THREADS=2
pgrep -f "vivo.py 9101" >/dev/null || (LARG=844 ALT=390 CEL=1 setsid nohup xvfb-run -a -s "-screen 0 1600x1000x24" python3.12 vivo.py 9101 /tmp/wk/pcel > cel.log 2>&1 &)
pgrep -f "vivo.py 9102" >/dev/null || (LARG=1366 ALT=700 CEL=0 setsid nohup xvfb-run -a -s "-screen 0 1600x1000x24" python3.12 vivo.py 9102 /tmp/wk/ppc > pc.log 2>&1 &)
sleep 4
