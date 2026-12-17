import json, pathlib, re, unittest
ROOT=pathlib.Path(__file__).parents[1]
DOMAIN=ROOT/'custom_components'/'tasmota_control_center'
class DistributionTests(unittest.TestCase):
    def test_release_identity(self):
        manifest=json.loads((DOMAIN/'manifest.json').read_text())
        panel=(DOMAIN/'frontend/panel.js').read_text()
        init=(DOMAIN/'__init__.py').read_text()
        self.assertIn('v'+manifest['version'],panel)
        suffix=re.search(r'panel-(v[0-9]+)',panel).group(1)
        self.assertIn('panel-'+suffix,init)
        self.assertIn('assets-'+suffix,init)
    def test_no_developer_tools_in_panel(self):
        panel=(DOMAIN/'frontend/panel.js').read_text()
        for forbidden in ('uiAudit()', 'class="cc-advanced"', 'dependency-tests', 'legacy-cleanup-apply'):
            self.assertNotIn(forbidden,panel)
    def test_translation_schema(self):
        def shape(obj):
            return {k:shape(v) for k,v in obj.items()} if isinstance(obj,dict) else type(obj).__name__
        base=json.loads((DOMAIN/'strings.json').read_text())
        for lang in ('it','en'):
            self.assertEqual(shape(base),shape(json.loads((DOMAIN/'translations'/f'{lang}.json').read_text())))
    def test_admin_panel(self):
        self.assertIn('require_admin=True',(DOMAIN/'__init__.py').read_text())

    def test_all_relative_frontend_imports_are_registered(self):
        init = (DOMAIN/'__init__.py').read_text()
        for source in (DOMAIN/'frontend').glob('*.js'):
            for name in re.findall(r"['\"]\\./([\\w.-]+\\.js)['\"]", source.read_text()):
                self.assertTrue((DOMAIN/'frontend'/name).is_file(), name)
                self.assertIn(name, init, f'Unregistered asset: {name}')
