cd /tmp/lab; pkill -x WebKitWebDriver; pkill -f lab/serve.py; sleep .5
(setsid nohup python3 /tmp/lab/serve.py /home/user/dancer-ragnarok- 8765 > srv.log 2>&1 &)
for p in 4500 4501; do (GDK_SCALE=${ESC:-1} setsid nohup xvfb-run -a -s "-screen 0 3000x2000x24" WebKitWebDriver --port=$p > wd$p.log 2>&1 &); done; sleep 2.5; cat wd4500.log srv.log
