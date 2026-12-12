import ast, pathlib, types, unittest, asyncio
ROOT=pathlib.Path(__file__).parents[1]
class PrivacyTests(unittest.TestCase):
    def test_diagnostics_excludes_identifiers(self):
        path=ROOT/'custom_components/tasmota_control_center/diagnostics.py'
        tree=ast.parse(path.read_text())
        fn=next(x for x in tree.body if isinstance(x,ast.AsyncFunctionDef) and x.name=='async_get_config_entry_diagnostics')
        ns={}; exec(compile(ast.Module(body=[fn],type_ignores=[]),str(path),'exec'),ns)
        obj=types.SimpleNamespace(devices={'PRIVATE':{'online':True,'ip':'PRIVATE'}},scanning=False,monitor=types.SimpleNamespace(active=True),backups=types.SimpleNamespace(busy=False,records=[{'data':'PRIVATE'}]),ota=types.SimpleNamespace(busy=False))
        result=asyncio.run(ns['async_get_config_entry_diagnostics'](types.SimpleNamespace(data={'tasmota_control_center':obj}),None))
        self.assertNotIn('PRIVATE',str(result))
