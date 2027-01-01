# navegador WebKit (motor do iPhone) que fica aberto e obedece pela porta. uso: python3.12 vivo.py porta perfil
import gi, sys, json, time, os, socket, threading
gi.require_version('Gtk','3.0'); gi.require_version('WebKit2','4.1')
from gi.repository import Gtk, WebKit2, GLib, Gdk
porta=int(sys.argv[1]); perfil=sys.argv[2]; W,H=int(os.environ.get('LARG',844)),int(os.environ.get('ALT',390)); CEL=os.environ.get('CEL','1')=='1'
dm=WebKit2.WebsiteDataManager(base_data_directory=perfil+'/d',base_cache_directory=perfil+'/c'); ctx=WebKit2.WebContext.new_with_website_data_manager(dm)
v=WebKit2.WebView.new_with_context(ctx); s=v.get_settings(); s.set_enable_webgl(True); s.set_enable_write_console_messages_to_stdout(True); s.set_enable_developer_extras(True); s.set_hardware_acceleration_policy(WebKit2.HardwareAccelerationPolicy.ALWAYS)
if CEL:
    s.set_user_agent('Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1')
    v.get_user_content_manager().add_script(WebKit2.UserScript.new("window.ontouchstart=null; { const m0=window.matchMedia.bind(window); window.matchMedia=q=>/coarse/.test(q)?{matches:true,media:q,addEventListener(){},addListener(){},removeEventListener(){}}:m0(q); } Object.defineProperty(navigator,'maxTouchPoints',{get:()=>5});",WebKit2.UserContentInjectedFrames.TOP_FRAME,WebKit2.UserScriptInjectionTime.START,None,None))
w=Gtk.OffscreenWindow(); w.set_default_size(W,H); w.set_size_request(W,H); w.add(v); w.show_all()
def js(cod,limite=40):
    r={}; l=GLib.MainLoop()
    def fim(o,res):
        try: x=v.call_async_javascript_function_finish(res); r['v']=x.to_string() if x else None
        except Exception as e: r['v']='ERRO '+str(e)
        l.quit()
    v.call_async_javascript_function(cod,-1,None,None,None,None,fim); t=GLib.timeout_add(int(limite*1000),l.quit); l.run()
    if 'v' in r: GLib.source_remove(t)
    return r.get('v','DEMOROU')
def espera(s):
    l=GLib.MainLoop(); GLib.timeout_add(int(s*1000),l.quit); l.run()
def foto(arq):
    l=GLib.MainLoop()
    def f(o,res):
        try: v.get_snapshot_finish(res).write_to_png(arq)
        except Exception as e: print('foto',e)
        l.quit()
    v.get_snapshot(WebKit2.SnapshotRegion.VISIBLE,WebKit2.SnapshotOptions.NONE,None,f); l.run()
def faz(c):
    if c['t']=='js': return js(c['x'],c.get('l',40))
    if c['t']=='foto': foto(c['x']); return 'ok'
    if c['t']=='abre': v.load_uri(c['x']); return 'ok'
    if c['t']=='tam': w.set_size_request(*c['x']); w.resize(*c['x']); espera(.6); return 'ok'
    if c['t']=='zoom': v.set_zoom_level(c['x']); espera(.5); return 'ok'
def atende():
    S=socket.socket(); S.setsockopt(socket.SOL_SOCKET,socket.SO_REUSEADDR,1); S.bind(('127.0.0.1',porta)); S.listen(5)
    while True:
        k,_=S.accept(); b=b''
        while not b.endswith(b'\n\n'):
            q=k.recv(65536)
            if not q: break
            b+=q
        ev=threading.Event(); r=[None]
        def roda():
            try: r[0]=faz(json.loads(b.decode()))
            except Exception as e: r[0]='ERRO '+repr(e)
            ev.set(); return False
        GLib.idle_add(roda); ev.wait(120); k.sendall(json.dumps(r[0]).encode()); k.close()
threading.Thread(target=atende,daemon=True).start(); print('pronto',flush=True); GLib.MainLoop().run()
