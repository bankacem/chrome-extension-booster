---
id: 8258d0e7-5600-4bcd-a275-f8c29d8dbd83
title: "Java Plugins in Chrome: What Still Works, What Does Not, and Safer Alternatives"
description: >-
  Chrome dropped NPAPI in 2015, killing Java applets. What still works, what doesn't, and the safer alternatives.
slug: java-plugins-chrome-compatibility-guide
status: published
excerpt: "Are Java applets still supported in Chrome? Get a clear answer, understand the current compatibility landscape, and explore safer, supported alternatives in this detailed guide."
meta_description: "Find out why Chrome no longer supports Java applets, what compatibility options remain and which safer alternatives to consider."
featured_image: /content/images/java-plugins-chrome-compatibility-guide/featured.webp
category: Chrome Extensions
tags: [Chrome, browser extensions]
keywords: ["chrome plugins java"]
author: Miccart Phen
published_at: 2026-08-23
read_time: 6
updated_at: '2026-12-11T20:26:25.453Z'
---
> 📌 **Article Type:** Comprehensive Guide | **Updated:** 2026

## Understanding Java Support in Chrome

If you’re trying to use Java plugins or applets in Google Chrome, you’ve likely encountered some major roadblocks. Since 2015, Chrome no longer supports NPAPI (Netscape Plugin Application Programming Interface), the framework required to run traditional Java applets in web browsers. This change was part of an industry-wide move to increase browser security and phase out outdated technologies.

In simple terms, Chrome does not support Java applets. This includes any plugins relying on the NPAPI architecture, which is the technology that was traditionally used to enable Java content in browsers. Attempting to use such outdated plugins will not work in any modern version of Chrome. Google itself has stated that NPAPI is permanently deprecated in Chrome and has recommended businesses and developers explore alternative solutions. [^1] [^2]

This change might pose challenges if you rely on Java applets for tasks like running online tools or legacy enterprise applications. However, there are alternative approaches to consider, such as Java Web Start or fully transitioning away from Java altogether. Below, we’ll break down what no longer works, what options still remain, and steps you can take to run Java-dependent applications safely in the current Chrome landscape.

---

![Java Plugins in Chrome: What Still Works, What Does Not, and Safer Alternatives workflow illustration](/content/images/java-plugins-chrome-compatibility-guide/java-plugins-chrome-compatibility-guide-workflow.webp)
*Screenshot: Editorial illustration of the practical chrome plugins java workflow described in this guide; it is not a product screenshot.*

## What No Longer Works: Java Applets and the Demise of NPAPI

![What No Longer Works: Java Applets and the Demise of NPAPI — chrome plugins java illustration for extensionto readers](https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=1200&q=80)

Java applets, which once allowed interactive Java applications to run directly in browser windows, relied on NPAPI technology. As of Chrome version 45 (released in September 2015), NPAPI support has been completely removed. This means:

- **Java Applets:** These small Java applications embedded in web pages can no longer be executed within Google Chrome or any other NPAPI-deprecating browser (e.g., Microsoft Edge, Mozilla Firefox as of 2017).
- **Java Plugins with NPAPI:** Plugins that function using Java Runtime Environment (JRE) to provide interactivity, applets, or other features are also unsupported.

Options such as enabling NPAPI via Chrome flags became entirely unavailable after those updates. Attempting to install third-party extensions that claim to enable Java plugin support in modern Chrome can pose significant security risks.

### What Is NPAPI and Why Was It Deprecated?
NPAPI was initially developed in the 1990s to allow browsers to run external plugins. Over time, it became outdated and increasingly prone to security vulnerabilities such as malware exploitation. Modern browsers like Chrome replaced NPAPI with alternative frameworks like PPAPI (Pepper Plugin API), which are more secure and efficient. Unfortunately, PPAPI does not support Java, which is why Java plugins are not an option in Chrome today. [^2]

---

## What Still Works: Java Web Start and Other Options

While applets are no longer an option, Java developers and end-users still have multiple ways to run Java applications safely:

### 1. **Java Web Start**

Java Web Start launches compatible JNLP applications outside the browser rather than embedding an applet in the page. It is not a universal way to run an applet, and a modern Java installation should not be assumed to include a JNLP launcher. Ask the application vendor which maintained launcher and Java runtime it supports, then verify the publisher and the application’s required permissions before running it.

### 2. **Switch to a Browser with Java Applet Support**

If Java applets are essential for your work, you may need to use a legacy browser that still supports NPAPI plugins, such as:

- **Internet Explorer 11:** This browser remains compatible with Java applets, though it is no longer actively developed and is unsupported by Microsoft for most users as of June 15, 2022. Organizations that require it can use Internet Explorer Mode in Microsoft Edge.
- **Pale Moon:** A community-driven browser that supports NPAPI plugins, making it a suitable option for running Java applets.

**Caution:** Using outdated browsers or tools to enable applet functionality carries serious security risks. Ensure proper isolation, such as using virtual machines or sandboxes, especially for sensitive applications.

### 3. **Rewriting or Migrating Legacy Applets**

Many businesses with legacy Java applications have chosen to rewrite existing applets or migrate them to frameworks that operate natively in modern browsers. Alternatives include:

- **JavaScript or HTML5:** Convert Java applets to modern web technologies for better compatibility and performance.
- **Server-Side Processing:** Shift the Java logic to a server-side backend and display outputs using modern front-end web technologies.
- **Application redesign:** Ask the vendor whether a supported desktop application or modern web interface can replace the legacy workflow.

---

## Identify the legacy technology before choosing a workaround

Ask the application owner whether the page needs an **embedded applet** or downloads a **JNLP** file. They are different problems: an applet historically ran inside a page through a browser plug-in, while a JNLP launcher starts an application outside the browser. Oracle’s [Chrome guidance](https://www.java.com/en/download/help/chrome.html) makes this distinction and confirms that Chrome 45 and later do not support the NPAPI Java plug-in.

For an internal business application, first request the vendor’s supported migration path. A separate JNLP-compatible launcher may be an option for a compatible application, but it does not turn an embedded applet into a modern Chrome feature. Any legacy environment needs an administrator’s risk review, limited access and a retirement plan; a virtual machine reduces exposure but is not a guarantee of safety.

## Alternatives for Java-Dependent Work

Even without applet support, developers can still enhance their productivity and workflow with compatible tools. While these are not Java plugins, they are excellent for Java-related tasks:

| **Tool**              | **Purpose**                                                                                     | **Platform**        |
|-----------------------|---------------------------------------------------------------------------------------------|---------------------|
| **Eclipse IDE**       | Comprehensive development environment for Java and web applications                          | Windows, macOS, Linux |
| **IntelliJ IDEA**     | Popular Java IDE offering advanced coding assistance, debugging, and frontend/backend support | Windows, macOS, Linux |
| **Postman**           | API testing and debugging tool suitable for Java-based backend services                     | Browser, Desktop    |
| **VS Code Extensions**| Extensions such as "Language Support for Java" allow Java integration in Visual Studio Code | Browser, Desktop    |

---

## Common Troubleshooting Issues

### Java Applets Do Not Work in Chrome

This is expected behavior, as Chrome doesn’t support Java applets. Ensure the application you’re trying to access doesn’t depend on Java applets. If it does, ask the application owner about migration or a supported legacy environment. A JNLP launcher helps only when the application is actually distributed in a compatible JNLP form.

### Java Web Start Applications Not Launching

1. Verify that JRE or OpenJDK is installed and up to date.
2. Ensure that the `.jnlp` file type is associated with the Java Web Start launcher.
3. Some security settings or policies might block the `.jnlp` files—check firewall or IT administrator restrictions.

### Permission Warnings from Chrome Extensions

Extensions used for testing or debugging Java applications often require access to browsing data or local files. Double-check permissions and manage these extensions judiciously to reduce security risks. Disable unnecessary features whenever possible.

---

## Companion Extensions That Complete Your Setup

If this guide solved one problem for you, the right companion extensions can solve the rest. Four picks from our catalog that fit this workflow:

- [ProTab Suspender](/extension/protab-suspender) — puts idle tabs to sleep to free memory, keeping long browsing sessions smooth on any machine.
- [Quick Screenshot Lite](/extension/quick-screenshot-lite) — captures clean screenshots in two clicks so you can save or share exactly what you are looking at without juggling menus.
- [Cookie Banner Blocker](/extension/cookie-banner-blocker) — auto-dismisses consent walls so unfamiliar sites open straight to their content.
- [Light Popup Blocker](/extension/light-popup-blocker) — keeps pop-ups and interstitials out of the way, which protects both your focus and your click accuracy.

Install only what matches a real need in your day.
## Related Guides {#related-guides}

Readers who used this guide also found these walkthroughs useful:

- [The AliDropship Extension: What It Does](/blog/extension-alidropship-5)
- [Dualless for Chrome: What It Does](/blog/dualless-chrome-7)
- [What the .to Extension Actually Does](/blog/unlocking-the-power-of-to-extension)
## Frequently Asked Questions

**Q: Can I use Java plugins in modern versions of Chrome?**
No, Chrome no longer supports NPAPI-based plugins, which are required for Java applets. It is not possible to run Java directly within modern Chrome browsers.

**Q: What is the alternative to Java applets in Chrome?**
The recommended alternative is Java Web Start, which allows Java applications to run outside the browser, independent of plugin support.

**Q: Are there any safe workarounds to enable Java applets in Chrome?**
All Chrome-approved methods for NPAPI support have been removed as of 2015. Using unsupported workarounds may compromise browser security and is not recommended.

**Q: Can I use older versions of Chrome to run Java applets?**
While older versions may still support NPAPI, downgrading Chrome is strongly discouraged due to the significant security vulnerabilities in unsupported versions.

**Q: How can I migrate a legacy Java applet?**
Legacy Java applets can often be rewritten using modern technologies such as Java Web Start, HTML5, JavaScript, or by shifting the logic to server-side platforms.

---

## Related ExtensionTo guides

For a related workflow, see the [Chrome extensions for web developers](/blog/unlocking-productivity-the-best-chrome-extensions-for-web-developers) on ExtensionTo.
For a related workflow, see the [professional developer Chrome extensions](/blog/pro-developer-chrome-extensions) on ExtensionTo.

## References

1. [Java.com: Support for Java Plugin in Chrome](https://www.java.com/en/download/help/chrome.html)
2. [Google Developer Resources: NPAPI Deprecation](https://developer.chrome.com/apps/npapi)
