# UI regression checks

Run `npm run test:ui` with the production build, a disposable migrated database in `TEST_DATABASE_URL` and Playwright Chromium. The runner uses a loopback server on port 32191. Run it separately from the browser, integration and print suites, which use the same port. Set `BROWSER_CHANNEL=chrome` to use an installed Chrome.

The test signs in a synthetic applicant and saves screenshots in the ignored `ui-samples/` folder. It checks widths of 320, 375, 640, 768, 1023, 1024, 1025 and 1440 CSS pixels with reduced motion enabled, focus on the skip link, keyboard dismissal and focus return, guest pages, a list of 20 drafts, long names, empty history, zoom and fit. The compatibility suite covers Firefox and WebKit. The print suite exercises the editor and preview with one and fifteen jobs in all eight templates.

## Visual review

Use the newly generated samples for the [redesign release review](redesign-release.md). They include Home, Templates, the dashboard, library, applications, editor, preview and import. The linked phone and desktop images below are historical references. The repeated letter in the title tests an unbroken 120-character string. The preview title now truncates so that the paper and controls stay visible on a phone. The full title remains in the editor. The red Remove action uses the shared danger color.

- [Phone captures at 320px](ui-320.png)
- [Desktop captures at 1440px](ui-1440.png)
- [Pull request and main verification runs](https://github.com/ashutoshsingh980756/Resume-Builder/actions/workflows/ci.yml)

The A4 estimate helps position content. Browser print settings, font metrics and breaks around entries can change the final page count. Review the print dialog before sharing a PDF. Automated layout and keyboard checks cover selected interactions. A full screen reader assessment and live external provider tests remain separate.
