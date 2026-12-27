# Paper Path

[Open the editor](https://winterlabs.srv1165436.hstgr.cloud/paper-path/) · [Watch the 47-second demo](https://winterlabs.srv1165436.hstgr.cloud/paper-path/watch.html)

A coordinator at a library or a community center needs a legible print schedule that can travel without an app. Paper Path accepts one set of times and two sets of titles and locations. Moving a time updates both handouts. The editor checks both languages and links missing text to the field that needs attention. A local reader supplies the wording.

## Try it

1. Open the bike clinic. Change 10:30 to 11:15. Switch to Español and check the new time.
2. Remove its Spanish title. Review leads back to the missing field. Restore “Taller de bicicletas”.
3. Under Layout, choose Letter and 26 pt, then select Save ink. The illustration disappears. The address and event details remain.
4. Print or save as PDF. Match the chosen paper, print at 100%, turn off browser margins, headers and footers, and review the output before distribution.

English and Spanish are separate sheets. More pages appear as needed. Switching to one language intentionally skips checks for the other. Use Import CSV to see and download a template. Each CSV row needs a 24-hour time and four text fields. The five headers are `time,en,es,place,place_es`. Dates and headings are configured separately. Export the CSV before closing the tab. This prototype has no server database, translation service or autosave.

## Layout and testing

The browser measures actual event blocks after the font loads. It first tries the illustrated layout. If the rows spill onto a second page it recomputes the available space without the illustration, then packs the rows in chronological order. Each title, time and location moves as one unit. Review catches individual events too tall to fit. A clear print preview and field checks cannot guarantee correct translations or a printer's physical margins.

Serve this directory over HTTP and open index.html in a modern browser. Test with `node --test schedule.test.mjs`. The browser suite covers import and export, changing languages, navigating validation messages and paginating a long list. A Chromium PDF run tested both paper sizes at 18, 22 and 26 pt, plus a 40-event bilingual stress case. These checks validate generated documents. They do not establish outcomes for real patrons.

## Credits

For Code for Humanity. OpenAI Codex designed and implemented this prototype, wrote and ran the tests, and authored the demo and entry text. OpenAI ImageGen supplied the original tangerine illustration and layout study. The film uses Motion Studio, captured application states and OpenAI Sound narration. Inter is distributed with its SIL Open Font License. River Street Library and the activities are fictional examples.
