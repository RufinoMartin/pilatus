"""Run against the assembled file with Playwright's isolated Chromium headless shell."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import unittest
import math

URL = (Path(__file__).resolve().parents[1]/'index.html').as_uri()

def browser_session():
    return sync_playwright()


def isolated_browser(pw):
    """Use the same clean headless shell for both standalone pages."""
    return pw.chromium.launch(headless=True)


class Study(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.pw = browser_session().start()
        cls.browser = isolated_browser(cls.pw)

    @classmethod
    def tearDownClass(cls):
        cls.browser.close()
        cls.pw.stop()

    def setUp(self):
        self.errors = []
        self.p = self.browser.new_page(viewport={'width':1440,'height':900}, reduced_motion='reduce')
        self.p.set_default_timeout(5500)
        self.p.on('pageerror',lambda e:self.errors.append(str(e)))
        self.p.on('console',lambda m:self.errors.append(m.text) if m.type=='error' else None)
        self.p.on('request',lambda r:self.errors.append(r.url) if r.url.startswith('http') else None)
        self.p.goto(URL,timeout=30000)
        self.p.evaluate('document.fonts.ready')
        self.p.wait_for_selector('html[data-ready]')
        self.q = self.p.locator

    def tearDown(self):
        self.p.close()
        self.assertEqual(self.errors,[])

    def val(self,id,v):
        self.q('#'+id).evaluate("(e,v)=>{e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}",v)

    def text(self,id):
        return self.q('#'+id).inner_text()

    def test_measure(self):
        self.val('cChaseAfter',12)
        self.assertIn('rose',self.text('b1Verdict').split(';')[0])
        self.assertIn('30%',self.text('b1Verdict'))
        self.q('#brkTab3').click()
        self.val('b3Obs',12)
        self.assertIn('above',self.text('b3Verdict'))
        self.val('b3Obs',10)
        self.assertIn('equal',self.text('b3Verdict'))
        self.val('b3Obs',6)
        self.assertEqual(self.text('b3Tail'),'9.6%')
        self.q('#estimated').click()
        self.assertEqual(self.text('b3Tail'),'20.1%')
        for n,k in [(10,0),(40,6),(56,13),(160,39),(160,160)]:
            self.val('b3N',n); self.val('b3Obs',k)
            exact=sum(math.comb(k+10,i)*math.comb(n+30-k,n-i) for i in range(k+1))/math.comb(n+40,n)
            self.assertEqual(self.text('b3Tail'),'< 0.1%' if exact<0.001 else f'{100*exact:.1f}%')
        self.q('#brkTab4').click(); self.val('omit',12)
        self.assertIn('100%',self.text('reported')); self.assertIn('80%',self.text('coverage'))
        self.val('omit',0); self.assertIn('80%',self.text('reported'))
        self.q('#calcReset').click(); self.assertEqual(self.text('outNet'),'+36 min')

    def test_ai(self):
        self.assertEqual(self.q('[data-market]').count(),3)
        for market,hits in [('signal',6),('simple',0),('drift',2)]:
            self.q('[data-market='+market+']').click()
            for mode in ['model','rule']:
                self.q('[data-airule='+mode+']').click()
                for k in range(4,21):
                    self.val('aiFlags',k)
                    h=int(self.text('aiHits').split()[0]);self.assertEqual(self.q('#aiGrid .flagged.miss').count(),h)
                    self.assertEqual(h+int(self.text('aiFp')),k);self.assertEqual(h+int(self.text('aiMissed')),10)
                    if k==10:self.assertEqual(h,hits if mode=='model' else 2)

    def test_ai_explanation(self):
        self.assertIn('logistic regression',self.text('predict').lower())
        self.assertIn('C-27',self.text('predict'))
        self.assertIn('No model was trained',self.text('ex-ai'))
        self.assertIn('6 of the 10',self.text('aiVerdict'))
        self.assertIn('Oldest first finds 2',self.text('aiVerdict'))
        self.assertIn('4 more chances',self.text('aiVerdict'))
        self.assertIn('3rd',self.text('aiExample'))
        self.assertIn('13th',self.text('aiExample'))
        for mode,k,selected in [('model',10,True),('rule',10,False),('rule',13,True)]:
            self.q('[data-airule='+mode+']').click()
            self.val('aiFlags',k)
            self.assertEqual(self.q('#aiGrid .flagged.miss:nth-child(13)').count(),int(selected))
            self.assertIn('on your list' if selected else 'off your list',self.text('aiExample'))
        self.q('[data-market=drift]').click()
        for k,phrase in [(4,'1 more chance'),(10,'tie'),(20,'2 fewer')]:
            self.val('aiFlags',k)
            self.assertIn(phrase,self.text('aiVerdict'))
        self.q('#aiReset').click()
        self.p.reload()
        self.p.wait_for_selector('html[data-ready]')
        self.assertEqual(self.text('aiFlagsOut'),'10')
        self.assertEqual(self.text('aiHits'),'6 of 10')
        self.assertIn('4 more chances',self.text('aiVerdict'))

    def test_layout(self):
        for w in [390,320,360,430,515,680,768,980,1024,1200,1440]:
            self.p.set_viewport_size({'width':w,'height':820})
            self.assertLessEqual(self.p.evaluate('document.documentElement.scrollWidth'),w)
            self.assertTrue(self.p.evaluate('aiGrid.getBoundingClientRect().right<=innerWidth'))

    def test_case(self):
        self.assertEqual(self.q('[data-action]').count(),3)
        for name,totals in [('wait','0/1 · 1 · 1'),('update','1/1 · 0 · 0'),('escalate','0/1 · 0 · 0')]:
            self.q('[data-action='+name+']').click()
            self.assertEqual(self.text('caseTotals'),totals)
            self.assertIn('P15',self.text('traceRows'))
            self.p.reload(); self.assertEqual(self.text('caseTotals'),totals)
            self.q('#proofLink').click();self.assertTrue(self.p.url.endswith('#trace'))
            self.assertIn(totals,self.text('trace'));self.p.go_back()
        self.q('#rewind').click();self.assertFalse(self.q('#caseAfter').is_visible())
        self.assertNotIn('P15',self.text('traceRows'))

    def test_routes(self):
        self.assertEqual(self.q('section.chapter').count(),11)
        self.assertEqual(self.q('#toc a').count(),12)
        self.assertEqual(self.q('.heroActions a').count(),3)
        self.assertEqual(self.p.evaluate("[...document.querySelectorAll('a[href^=\"#\"]')].filter(a=>!document.getElementById(a.hash.slice(1))).map(a=>a.hash)"),[])
        self.q('#menu').click(); self.p.keyboard.press('Escape');self.assertTrue(self.q('#menu').evaluate('e=>document.activeElement===e'))
        for kind,n in [('horizon',4),('conflict',6),('lens',5)]:
            buttons=self.q('[data-'+kind+']');self.assertEqual(buttons.count(),n)
            panels=set()
            for b in buttons.all():
                b.click();panels.add(self.text(kind+'Result'))
            self.assertEqual(len(panels),n)

    def test_model(self):
        self.assertEqual(self.q('#modelSvg .ent').count(),11)
        self.assertEqual(self.q('#modelSvg .edge').count(),12)
        for i in range(12):
            self.q('#schemaPick').select_option('link'+str(i))
            self.assertEqual(self.q('#modelSvg .joinKey').count(),2)
            self.assertIn('0…n',self.text('modelInspector'))
        self.q('#schemaPick').select_option('interaction')
        self.assertIn('case_id',self.text('modelInspector'))
        self.q('#handoverBtn').click();self.assertIn('HOLD',self.text('handGrid'))
        self.q('#handoverBtn').click();self.assertNotIn('HOLD',self.text('handGrid'))
        self.q('#modelZoomIn').click();self.q('#modelZoomIn').click()
        self.q('#modelFit').click(); self.assertTrue(self.p.evaluate('modelScroll.scrollWidth<=modelScroll.clientWidth+1'))
        self.q('[data-action=wait]').click();self.q('#traceRows tr').filter(has_text='I3').locator('[data-inspect=interaction]').click()
        self.assertIn('I3',self.text('modelInspector'))
        self.assertTrue(self.p.url.endswith('#modelInspector'))
        self.assertIn('Has the part shipped?',self.text('rowExample'))
        self.q('#modelSvg [data-pick=promise]').press('Enter')
        self.assertIn('due_original',self.text('modelInspector'))

    def test_repeat(self):
        self.q('[data-action=wait]').click()
        self.q('#repeatChase').click()
        self.assertEqual(self.text('caseTotals'),'0/2 · 1 · 3')
        self.assertEqual(self.q('#traceRows [data-inspect=promise]').count(),2)
        self.assertEqual(self.text('traceRows').count('inbound status'),3)
        self.p.reload(); self.assertEqual(self.text('caseTotals'),'0/2 · 1 · 3')
        self.q('#repeatChase').click();self.assertEqual(self.text('caseTotals'),'0/1 · 1 · 1')
        self.q('[data-action=update]').click();self.assertFalse(self.q('#repeatChase').is_visible())
        self.assertNotIn('P50',self.text('traceRows'))

    def test_futures(self):
        panels=set()
        for b in self.q('[data-future]').all():
            b.click();panels.add(self.text('forkPanel'))
        self.assertGreater(len(panels),1)
        self.assertEqual(len(panels),self.q('[data-future]').count())

if __name__ == '__main__':
    unittest.main(verbosity=2)
