"""Local or --live regression check for the single-page competition brief."""
import re
import sys
from pathlib import Path
from browser_check import browser_session, isolated_browser

ROOT = Path(__file__).resolve().parents[1]
FILE = ROOT / 'competition.html'
SITE = 'https://rufinomartin.github.io/pilatus/competition.html'


def verify():
    assert FILE.exists(), 'Missing standalone competition brief'
    target = SITE if '--live' in sys.argv else FILE.as_uri()
    with browser_session() as pw:
        browser = isolated_browser(pw)
        page = browser.new_page(viewport={'width': 1366, 'height': 768})
        errors = []
        page.on('request', lambda r: errors.append(r.url) if r.url.startswith('http') and r.url != SITE else None)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
        response = page.goto(target)
        if target == SITE:
            assert response.ok and response.body() == FILE.read_bytes()
        page.evaluate('document.fonts.ready')
        rows = page.locator('[data-delivered]')
        expected = {'PC-12': 82, 'PC-24': 50, 'PC-21': 14, 'PC-7 MKX': 1}
        assert rows.count() == len(expected)
        for row, (label, count) in zip(rows.all(), expected.items()):
            assert label in row.inner_text() and int(row.get_attribute('data-delivered')) == count
            assert row.locator('svg').is_visible() and str(count) == row.locator('.qty').inner_text()
        assert sum(expected.values()) == 147
        assert [int(e.get_attribute('data-sales')) for e in page.locator('[data-sales]').all()] == [1181, 491]
        assert [int(e.get_attribute('data-region')) for e in page.locator('[data-region]').all()] == [776, 572, 190, 99, 35]
        body = page.locator('body').inner_text()
        for s in ['1,672', '170', '1,181', '491', '80.6%', 'King Air', 'Phenom', 'T-6', 'Grob', 'CrystalCare']:
            assert s in body, s
        print('Aircraft, sales and rival checks passed.')
        assert 'no sales split' in body.lower() or 'does not break out sales' in body.lower()
        assert '119m' in body, 'Show the known US sales & service figure before expanding notes'
        assert '12 went to Europe' in body, 'Include a regional competitor example on the sheet'
        assert 'not market shares' in body
        assert not page.locator('script').count()
        assert not page.locator('details').evaluate('e=>e.open')
        page.locator('summary').click()
        refs = page.locator('.ref').evaluate_all('els => els.map(e=>[e.textContent,e.href])')
        sources = page.locator('ol a').evaluate_all('els => els.map(e=>[e.textContent.split(" ")[0],e.href])')
        assert sorted(set(map(tuple, refs))) == sorted(map(tuple, sources))
        assert len({url for _, url in sources}) == len(sources) and all(url.startswith('https://') for _, url in sources)
        page.keyboard.press('Enter')
        assert not page.locator('details').evaluate('e=>e.open')
        for width in (320, 390, 650, 768, 901, 1024, 1366, 1440):
            page.set_viewport_size({'width': width, 'height': 768})
            assert page.evaluate('document.documentElement.scrollWidth') <= width
            if width >= 1200:
                assert page.evaluate('document.documentElement.scrollHeight') < 1250
        for width in (320, 390):
            phone = browser.new_page(is_mobile=True, viewport={'width': width, 'height': 800})
            phone.goto(target)
            phone.evaluate('document.fonts.ready')
            phone.locator('summary').click()
            assert phone.evaluate('[innerWidth,document.documentElement.scrollWidth,visualViewport.scale]') == [width, width, 1]
            phone.close()
        page.emulate_media(media='print')
        printed = ' '.join(page.locator('body').inner_text().split())
        # Chromium emits explicit PDF page objects. Count leaves, not /Pages nodes.
        pdf = page.pdf(prefer_css_page_size=True, print_background=True)
        assert pdf.startswith(b'%PDF-') and len(re.findall(rb'/Type\s*/Page\b', pdf)) == 1
        for label in ('King Air', 'Phenom', 'Grob', 'CrystalCare', '119m', 'Rufino Martin'):
            assert label in printed, label
        assert not errors, errors
        print(f'{len(sources)} source links matched; desktop, phone and single-page A4 checks passed.')
        browser.close()


if __name__ == '__main__':
    verify()
