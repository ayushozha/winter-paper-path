def run(p,narrow,snap,out):
    e=p.locator
    p.evaluate("document.fonts.ready")
    p.evaluate("document.querySelector('#preview img').decode()")
    def shot(name):
        p.wait_for_timeout(115)
        snap(name,{'page':'#frame','print':'#print','layout':'#layout','review':'#review','en':'#en','es':'#es','panel':'#panel'})
    def fill(k,t):e('#field-'+k).fill(t)
    def press(s):e(s).click()
    def fit(count=None):
        if count is not None:assert e('#printout .sheet').count()==count
        assert p.evaluate("""[...document.querySelectorAll('#printout .sheet')].every(s=>s.scrollHeight<=s.clientHeight+1&&s.scrollWidth<=s.clientWidth+1&&[...s.querySelectorAll('.event time')].every(t=>t.scrollWidth<=t.clientWidth+1))""")
    p.emulate_media(media='print')
    fit(2)
    p.emulate_media(media='screen')
    assert e('#preview').get_by_text('Seed swap').count()==1
    shot('start')
    press('#es')
    assert e('#preview').get_by_text('Intercambio de semillas').count()==1
    shot('spanish')
    press('[data-i="1"]')
    fill('time','11:15')
    press('#en')
    shot('updated')
    fill('es','')
    assert '1 issue' in e('#print').inner_text()
    shot('missing')
    press('#print')
    assert e('#review').get_attribute('aria-pressed')=='true'
    assert 'Spanish title' in e('#panel').inner_text()
    shot('flagged')
    e('.summary button').first.click()
    assert p.evaluate('document.activeElement.id')=='field-es'
    fill('es','Taller de bicicletas')
    assert e('#preview').get_by_text('11:15').count()==1
    shot('fixed')
    press('#layout')
    e('#field-paper').select_option('letter')
    e('#field-size').select_option('26')
    e('#ink').check()
    shot('economy')
    assert e('#preview .fruit').is_hidden()
    press('#review')
    assert 'Ready to print' in e('#panel').inner_text()
    shot('ready')
    p.emulate_media(media='print')
    fit(2)
    p.emulate_media(media='screen')
    press('#schedule')
    with p.expect_download() as got:
        press('.actions .tertiary')
    csv=got.value.path().read_text(encoding='utf-8-sig')
    assert '11:15' in csv and 'Taller de bicicletas' in csv
    press('#import')
    def attach(v):e('#file').set_input_files({'name':'import.csv','mimeType':'text/csv','buffer':v.encode('utf-8')})
    attach('invalid,columns')
    p.wait_for_function("document.querySelector('#filemsg').textContent.includes('five headings')")
    assert e('#apply').is_disabled()
    rows=['time,en,es,place,place_es']+[f'{i:02d}:20,Event {i},Actividad {i},Room {i},Sala {i}' for i in reversed(range(8,20))]
    attach('\n'.join(rows))
    press('#apply')
    assert e('.row').count()==12
    assert e('#printout .event').count()==24
    assert e('#printout .sheet').count()>2
    assert '08:20' in e('#preview .event time').first.inner_text()
    press('#next')
    assert e('#pageNo').inner_text().startswith('2 /')
    press('#prev')
    press('#es')
    assert 'Actividad 8' in e('#preview').inner_text()
    p.emulate_media(media='print')
    fit()
    p.emulate_media(media='screen')
    press('#add')
    assert e('.row').count()==13
    press('.remove')
    assert e('.row').count()==12
    press('#notice button')
    assert e('.row').count()==13
