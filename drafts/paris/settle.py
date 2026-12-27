import re, sys
t = open('stroke.py').read().replace("app.film(); print(where, size", "app.film(hold=True); print(where, size").replace("frames/stroke-", "frames/settle-")
t = t.replace("app.close()", "t = time.time(); app.wait(.3); app.film(); print('settled after', round(time.time() - t, 1), 's', flush=True)\napp.close()")
exec(compile(t, 'stroke.py', 'exec'))
