# Accessibility Testing Checklist

This checklist helps ensure the Aydınlat Kapımda website meets WCAG 2.1 AA accessibility standards.

## 🧪 Automated Testing Tools

### Required Tools
- [axe DevTools Extension](https://www.deque.com/axe/devtools/) - Browser extension for accessibility testing
- [WAVE Web Accessibility Evaluation Tool](https://wave.webaim.org/) - Online accessibility checker
- [Lighthouse](https://developers.google.com/web/tools/lighthouse) - Built into Chrome DevTools

### Testing Commands
```bash
# Run Lighthouse audit in Chrome DevTools
# 1. Open Chrome DevTools (F12)
# 2. Go to Lighthouse tab
# 3. Check "Accessibility" category
# 4. Click "Generate report"

# Validate HTML
# Use https://validator.w3.org/ for HTML validation

# Validate CSS
# Use https://jigsaw.w3.org/css-validator/ for CSS validation
```

## ✅ Manual Testing Checklist

### 1. Keyboard Navigation
- [ ] Tab order is logical and follows visual layout
- [ ] All interactive elements are keyboard accessible
- [ ] Focus indicators are clearly visible
- [ ] Skip link works and focuses main content
- [ ] Mobile menu can be opened/closed with keyboard
- [ ] Focus is trapped within mobile menu when open
- [ ] Escape key closes modals/menus
- [ ] Form inputs can be operated with keyboard

### 2. Screen Reader Testing
- [ ] Page title is descriptive
- [ ] Headings form proper hierarchy (h1 → h2 → h3)
- [ ] Images have appropriate alt text
- [ ] Links are descriptive out of context
- [ ] Form inputs have proper labels
- [ ] Dynamic content changes are announced
- [ ] ARIA landmarks are present and correct
- [ ] Navigation menus are properly announced

### 3. Visual Accessibility
- [ ] Text contrast meets WCAG AA standards (4.5:1 for normal text)
- [ ] Large text contrast meets standards (3:1 for 18pt+)
- [ ] Interactive elements have sufficient contrast
- [ ] Color is not the only way to convey information
- [ ] Text can be resized to 200% without breaking layout
- [ ] Content is readable when browser zoom is used

### 4. Cognitive Accessibility
- [ ] Page language is specified
- [ ] Content is organized and easy to scan
- [ ] Instructions are clear and concise
- [ ] Error messages are helpful and specific
- [ ] Forms provide clear feedback
- [ ] Navigation is consistent across pages

### 5. Motor/Mobility
- [ ] Click targets are at least 44x44px (or equivalent)
- [ ] There is sufficient space between interactive elements
- [ ] No time limits without user control
- [ ] Content doesn't require precise mouse movements

## 🔍 Specific Component Testing

### Header/Navigation
- [ ] Logo has descriptive alt text
- [ ] Navigation links are keyboard accessible
- [ ] Mobile menu toggle works with keyboard
- [ ] Dropdown menus are keyboard accessible
- [ ] Search functionality is accessible
- [ ] Cart button announces item count changes

### Hero Section
- [ ] Headings are properly nested
- [ ] Call-to-action buttons are accessible
- [ ] Decorative elements are hidden from screen readers
- [ ] Text overlays have sufficient contrast

### Product Cards
- [ ] Product images have appropriate alt text
- [ ] Product names are links or buttons
- [ ] Price information is accessible
- [ ] "Add to Cart" buttons are accessible
- [ ] Cards can be activated with keyboard

### Footer
- [ ] Footer navigation is accessible
- [ ] Social media links have descriptive labels
- [ ] Newsletter form is accessible
- [ ] Contact information is properly marked up

### Forms
- [ ] All inputs have associated labels
- [ ] Required fields are clearly indicated
- [ ] Error messages are associated with inputs
- [ ] Form validation provides helpful feedback
- [ ] Submit buttons are descriptive

## 📱 Mobile Accessibility Testing

### Touch Targets
- [ ] Minimum 44x44px touch targets
- [ ] Adequate spacing between touch targets
- [ ] No accidental activations

### Mobile Gestures
- [ ] Essential functions work without gestures
- [ ] Alternative keyboard/touch methods available
- [ ] Swipe gestures are not required for core functionality

### Mobile Screen Readers
- [ ] VoiceOver (iOS) compatibility
- [ ] TalkBack (Android) compatibility
- [ ] Mobile content reading order is logical

## 🌐 Cross-Browser Testing

### Required Browsers
- [ ] Chrome (latest)
- [ ] Firefox (latest)
- [ ] Safari (latest)
- [ ] Edge (latest)

### Mobile Browsers
- [ ] iOS Safari
- [ ] Chrome Mobile
- [ ] Samsung Internet

## 📊 Testing Frequency

### During Development
- Run automated tests with each significant change
- Manual keyboard testing after layout changes
- Screen reader testing for new components

### Before Release
- Full automated accessibility audit
- Complete manual testing checklist
- Cross-browser and cross-device testing
- Real user testing if possible

### Ongoing Monitoring
- Regular automated scans
- User feedback monitoring
- Accessibility issue tracking

## 🚨 Common Issues to Watch For

### High Priority
- Missing alt text on informative images
- Insufficient color contrast
- Keyboard traps
- Missing form labels
- Improper heading structure

### Medium Priority
- Missing ARIA labels
- Poor focus management
- Inconsistent navigation
- Unclear error messages

### Low Priority
- Redundant links
- Empty headings
- Missing skip links on short pages
- Language specification

## 📝 Reporting Template

### Issue Report Format
```
**Issue:** [Brief description of the problem]
**Severity:** [Critical/High/Medium/Low]
**WCAG Guideline:** [e.g., 1.4.3 Contrast (Minimum)]
**Browser/Device:** [Where issue occurs]
**Steps to Reproduce:**
1. [Step 1]
2. [Step 2]
3. [Step 3]
**Expected Behavior:** [What should happen]
**Actual Behavior:** [What actually happens]
**Suggested Fix:** [How to resolve the issue]
```

## 🎯 Success Metrics

### Automated Testing
- [ ] 0 axe violations
- [ ] 0 WAVE errors
- [ ] Lighthouse accessibility score: 95+

### Manual Testing
- [ ] All checklist items complete
- [ ] No critical accessibility barriers
- [ ] Consistent experience across assistive technologies

## 📚 Resources

### Documentation
- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices](https://www.w3.org/TR/wai-aria-practices-1.1/)
- [WebAIM Accessibility Checklist](https://webaim.org/standards/wcag/checklist)

### Testing Tools
- [axe Core](https://github.com/dequelabs/axe-core)
- [WAVE API](https://wave.webaim.org/api/)
- [Lighthouse CI](https://github.com/GoogleChrome/lighthouse-ci)

### Communities
- [WebAIM Forums](https://webaim.org/discussion/)
- [A11y Project](https://www.a11yproject.com/)
- [Accessibility Slack](https://web-a11y.slack.com/)

---

**Remember:** Accessibility is not a one-time checklist item but an ongoing commitment to inclusive design. Test regularly, gather user feedback, and continuously improve the user experience for everyone.