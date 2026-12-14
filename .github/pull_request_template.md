## What changes

**Before:**

**After:**

Closes #

## How to check it

<!-- Steps a reviewer can follow, and a preview link if there is one. -->

## Checklist

- [ ] `npm run check` passes, and `npm run e2e` for anything people see
- [ ] No secrets, keys or personal data in the code, commits or screenshots
- [ ] Docs and `.env.example` updated if setup changed
- [ ] Anything people see passes the UI review in `levuche-ui-review`: the layout check (`e2e/layout.spec.ts`) and screenshots at 320, 390, 1024 and 1440 px, light and dark, looked at and shown here
- [ ] Works with a keyboard and a screen reader, with readable contrast
- [ ] A new or changed component is tested in every scenario in `levuche-new-section` "Test every scenario", with the table and its results above or in the issue
- [ ] A new or changed section, component or setting has every step in `levuche-new-section` done for this repo, and what's left elsewhere is listed above with its issues
