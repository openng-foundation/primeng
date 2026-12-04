import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner } from './helpers';

describe('styleclass-to-class', () => {
    it('rewrites a static styleClass to class when there is no existing class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass="my-toast"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="my-toast"></p-toast>\n`);
    });

    it('merges a static styleClass into an existing static class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class="existing" styleClass="my-toast"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="existing my-toast"></p-toast>\n`);
    });

    it('rewrites an unquoted static styleClass to a quoted class when there is no existing class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass=my-toast></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="my-toast"></p-toast>\n`);
    });

    it('merges a quoted static styleClass into an existing unquoted class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class=existing styleClass="my-toast"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="existing my-toast"></p-toast>\n`);
    });

    it('merges an unquoted static styleClass into an existing quoted class attribute', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast class="existing" styleClass=my-toast></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="existing my-toast"></p-toast>\n`);
    });

    it('rewrites a bound [styleClass] to [class] when there is no existing class binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast [styleClass]="myClass"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast [class]="myClass"></p-toast>\n`);
    });

    it('rewrites an unquoted bound [styleClass] to a quoted [class] when there is no existing class binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast [styleClass]=myClass></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast [class]="myClass"></p-toast>\n`);
    });

    it('preserves a slash in an unquoted static styleClass value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass=w-1/2></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="w-1/2"></p-toast>\n`);
    });

    it("stops an unquoted static styleClass value before a self-closing tag's slash", async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast styleClass=my-toast/>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast class="my-toast"/>\n`);
    });

    it('leaves [styleClass] in place and reports a conflict when [class] is already bound', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast [class]="otherClass" [styleClass]="myClass"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
        expect(warnings.join('\n')).toContain('/src/app/app.html:1');
    });

    it('does not rewrite styleClass text that only appears inside a different attribute value', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast aria-label='styleClass="do not edit"'></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('does not touch styleClass on selectors outside MIGRATED_SELECTORS', async () => {
        const runner = createMigrationRunner();
        const content = `<p-button styleClass="my-button"></p-button>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('rewrites styleClass inside an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + '    template: `<p-toast styleClass="my-toast" [life]="3000"></p-toast>`\n' + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).toContain('<p-toast class="my-toast" [life]="3000"></p-toast>');
        expect(ts).not.toContain('styleClass');
    });

    it('does not rewrite non-template string literals in TypeScript', async () => {
        const runner = createMigrationRunner();
        const content = `export const label = '<p-toast styleClass="x"></p-toast>';\n`;
        const tree = createAppTree({ '/src/app/config.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/config.ts')).toBe(content);
    });

    it('rewrites styleClass inside a double-quoted inline template whose HTML attributes need escaped quotes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + '    template: "<p-toast styleClass=\\"my-toast\\" [life]=\\"3000\\"></p-toast>"\n' + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).toContain('template: "<p-toast class=\\"my-toast\\" [life]=\\"3000\\"></p-toast>"');
        expect(ts).not.toContain('styleClass');
    });

    it('rewrites styleClass inside a single-quoted inline template whose HTML attributes need escaped quotes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` + '@Component({\n' + "    selector: 'app-card',\n" + "    template: '<p-toast styleClass=\\'my-toast\\' [life]=\\'3000\\'></p-toast>'\n" + '})\n' + `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).toContain("template: '<p-toast class=\\'my-toast\\' [life]=\\'3000\\'></p-toast>'");
        expect(ts).not.toContain('styleClass');
    });

    it('does not rewrite a `template` property nested inside providers metadata', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n` +
            '@Component({\n' +
            "    selector: 'app-card',\n" +
            "    template: '<p-toast></p-toast>',\n" +
            "    providers: [{ provide: 'TPL', useValue: { template: '<p-toast styleClass=\"x\"></p-toast>' } }]\n" +
            '})\n' +
            `export class CardComponent {}\n`;
        const tree = createAppTree({ '/src/app/card.component.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(content);
    });

    it('does not rewrite a `template` property belonging to a non-Component decorator', async () => {
        const runner = createMigrationRunner();
        const content = `function CustomDecorator(config: { template: string }) {\n` + '    return () => {};\n' + '}\n\n' + '@CustomDecorator({ template: \'<p-toast styleClass="x"></p-toast>\' })\n' + `export class NotAComponent {}\n`;
        const tree = createAppTree({ '/src/app/not-a-component.ts': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/not-a-component.ts')).toBe(content);
    });

    it('does not touch node_modules or dist', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast styleClass="x"></p-toast>\n`;
        const tree = createAppTree({
            '/node_modules/pkg/tpl.html': content,
            '/dist/app/tpl.html': content
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/node_modules/pkg/tpl.html')).toBe(content);
        expect(result.readContent('/dist/app/tpl.html')).toBe(content);
    });

    it('rewrites a static styleClass to class on p-message', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-message severity="error" styleClass="my-message"></p-message>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-message severity="error" class="my-message"></p-message>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-message', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-message [styleClass]="myClass"></p-message>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-message [class]="myClass"></p-message>\n`);
    });

    it('rewrites a static styleClass to class on p-tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag severity="success" styleClass="my-tag"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag severity="success" class="my-tag"></p-tag>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag [styleClass]="myClass"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag [class]="myClass"></p-tag>\n`);
    });

    it('merges styleClass into an existing static class on p-tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-tag class="existing" styleClass="my-tag"></p-tag>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-tag class="existing my-tag"></p-tag>\n`);
    });

    it('rewrites a static styleClass to class on p-skeleton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-skeleton width="10rem" styleClass="mb-2"></p-skeleton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-skeleton width="10rem" class="mb-2"></p-skeleton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-skeleton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-skeleton [styleClass]="myClass"></p-skeleton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-skeleton [class]="myClass"></p-skeleton>\n`);
    });

    it('merges styleClass into an existing static class on p-skeleton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-skeleton class="existing" styleClass="mb-2"></p-skeleton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-skeleton class="existing mb-2"></p-skeleton>\n`);
    });

    it('rewrites a static styleClass to class on p-card', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-card header="Title" styleClass="my-card"></p-card>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-card header="Title" class="my-card"></p-card>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-card', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-card [styleClass]="myClass"></p-card>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-card [class]="myClass"></p-card>\n`);
    });

    it('merges styleClass into an existing static class on p-card', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-card class="flex-1" styleClass="border shadow-none"></p-card>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-card class="flex-1 border shadow-none"></p-card>\n`);
    });

    it('rewrites a static styleClass to class on p-radiobutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radiobutton name="group" styleClass="my-radio"></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radiobutton name="group" class="my-radio"></p-radiobutton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-radiobutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radiobutton [styleClass]="myClass"></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radiobutton [class]="myClass"></p-radiobutton>\n`);
    });

    it('merges styleClass into an existing static class on p-radiobutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radiobutton class="existing" styleClass="my-radio"></p-radiobutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radiobutton class="existing my-radio"></p-radiobutton>\n`);
    });

    it('rewrites styleClass on the p-radioButton and p-radio-button aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-radioButton styleClass="a"></p-radioButton>\n<p-radio-button [styleClass]="b"></p-radio-button>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-radioButton class="a"></p-radioButton>\n<p-radio-button [class]="b"></p-radio-button>\n`);
    });

    it('rewrites a static styleClass to class on p-progressbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressbar [value]="50" styleClass="h-1"></p-progressbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressbar [value]="50" class="h-1"></p-progressbar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-progressBar and p-progress-bar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressBar [styleClass]="barClass"></p-progressBar>\n<p-progress-bar [styleClass]="otherClass" />\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressBar [class]="barClass"></p-progressBar>\n<p-progress-bar [class]="otherClass" />\n`);
    });

    it('merges styleClass into an existing static class on p-progressbar in an inline template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `@Component({ template: \`<p-progressbar class="w-full" styleClass="!h-1.5 !rounded-full" />\` })\nexport class App {}\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toBe(`@Component({ template: \`<p-progressbar class="w-full !h-1.5 !rounded-full" />\` })\nexport class App {}\n`);
    });

    it('rewrites a static styleClass to class on p-divider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-divider layout="vertical" styleClass="m-0"></p-divider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-divider layout="vertical" class="m-0"></p-divider>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-divider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-divider [styleClass]="myClass"></p-divider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-divider [class]="myClass"></p-divider>\n`);
    });

    it('merges styleClass into an existing static class on p-divider', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-divider class="existing" styleClass="m-0"></p-divider>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-divider class="existing m-0"></p-divider>\n`);
    });

    it('rewrites a static styleClass to class on p-progressspinner', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressspinner strokeWidth="4" styleClass="my-spinner"></p-progressspinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressspinner strokeWidth="4" class="my-spinner"></p-progressspinner>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-progressspinner', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressspinner [styleClass]="myClass"></p-progressspinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressspinner [class]="myClass"></p-progressspinner>\n`);
    });

    it('merges styleClass into an existing static class on p-progressspinner', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressspinner class="existing" styleClass="my-spinner"></p-progressspinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressspinner class="existing my-spinner"></p-progressspinner>\n`);
    });

    it('rewrites styleClass on the p-progressSpinner and p-progress-spinner aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-progressSpinner styleClass="a"></p-progressSpinner>\n<p-progress-spinner [styleClass]="b"></p-progress-spinner>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-progressSpinner class="a"></p-progressSpinner>\n<p-progress-spinner [class]="b"></p-progress-spinner>\n`);
    });

    it('rewrites a static styleClass to class on p-toolbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toolbar styleClass="my-toolbar"></p-toolbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toolbar class="my-toolbar"></p-toolbar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-toolbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toolbar [styleClass]="myClass"></p-toolbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toolbar [class]="myClass"></p-toolbar>\n`);
    });

    it('merges styleClass into an existing static class on p-toolbar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toolbar class="existing" styleClass="my-toolbar"></p-toolbar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toolbar class="existing my-toolbar"></p-toolbar>\n`);
    });

    it('rewrites a static styleClass to class on p-timeline', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-timeline [value]="events" align="alternate" styleClass="customized-timeline"></p-timeline>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-timeline [value]="events" align="alternate" class="customized-timeline"></p-timeline>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-timeline', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-timeline [value]="events" [styleClass]="myClass"></p-timeline>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-timeline [value]="events" [class]="myClass"></p-timeline>\n`);
    });

    it('merges styleClass into an existing static class on p-timeline', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-timeline class="existing" styleClass="customized-timeline"></p-timeline>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-timeline class="existing customized-timeline"></p-timeline>\n`);
    });

    it('rewrites a static styleClass to class on p-chip', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip label="Action" styleClass="my-chip"></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip label="Action" class="my-chip"></p-chip>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-chip', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip [styleClass]="myClass"></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip [class]="myClass"></p-chip>\n`);
    });

    it('merges styleClass into an existing static class on p-chip', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip class="existing" styleClass="my-chip"></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip class="existing my-chip"></p-chip>\n`);
    });

    it('switches quotes when the merged class value contains the existing class quote character', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-chip class='a' styleClass="it's"></p-chip>\n<p-chip class=b styleClass='say-"hi"'></p-chip>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-chip class="a it's"></p-chip>\n<p-chip class='b say-"hi"'></p-chip>\n`);
    });

    it('leaves styleClass in place and reports a conflict when the merged class value contains both quote characters', async () => {
        const runner = createMigrationRunner();
        const content = `<p-chip label="x"\n    class='it"s' styleClass="it's"></p-chip>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
        expect(warnings.join('\n')).toContain('/src/app/app.html:1');
    });

    it('rewrites a static styleClass to class on p-avatar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-avatar label="JD" styleClass="my-avatar"></p-avatar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-avatar label="JD" class="my-avatar"></p-avatar>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-avatar', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-avatar [styleClass]="myClass"></p-avatar>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-avatar [class]="myClass"></p-avatar>\n`);
    });

    it('rewrites a static styleClass to class on p-splitter', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitter layout="vertical" styleClass="my-splitter"></p-splitter>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitter layout="vertical" class="my-splitter"></p-splitter>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-splitter', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitter [styleClass]="myClass"></p-splitter>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitter [class]="myClass"></p-splitter>\n`);
    });

    it('merges styleClass into an existing static class on p-splitter', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-splitter class="mb-8" styleClass="my-splitter"></p-splitter>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-splitter class="mb-8 my-splitter"></p-splitter>\n`);
    });

    it('rewrites a static styleClass to class on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup styleClass="my-group"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup class="my-group"></p-inputgroup>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup [styleClass]="myClass"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup [class]="myClass"></p-inputgroup>\n`);
    });

    it('merges styleClass into an existing static class on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup class="existing" styleClass="my-group"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup class="existing my-group"></p-inputgroup>\n`);
    });

    it('rewrites styleClass on the p-inputGroup and p-input-group aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputGroup styleClass="a"></p-inputGroup>\n<p-input-group [styleClass]="b"></p-input-group>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputGroup class="a"></p-inputGroup>\n<p-input-group [class]="b"></p-input-group>\n`);
    });

    it('rewrites the canonical bind-styleClass form to bind-class on p-inputgroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup bind-styleClass="myClass"></p-inputgroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup bind-class="myClass"></p-inputgroup>\n`);
    });

    it('reports a conflict instead of rewriting bind-styleClass alongside an existing class binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputgroup [class]="existing" bind-styleClass="myClass"></p-inputgroup>\n`
        });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputgroup [class]="existing" bind-styleClass="myClass"></p-inputgroup>\n`);
        expect(warnings.join('\n')).toContain('/src/app/app.html:1');
    });

    it('rewrites a static styleClass to class on p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton onLabel="On" styleClass="my-toggle"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton onLabel="On" class="my-toggle"></p-togglebutton>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton [styleClass]="myClass"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton [class]="myClass"></p-togglebutton>\n`);
    });

    it('merges styleClass into an existing static class on p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton class="existing" styleClass="my-toggle"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton class="existing my-toggle"></p-togglebutton>\n`);
    });

    it('rewrites styleClass on the p-toggleButton and p-toggle-button aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleButton styleClass="a"></p-toggleButton>\n<p-toggle-button [styleClass]="b"></p-toggle-button>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleButton class="a"></p-toggleButton>\n<p-toggle-button [class]="b"></p-toggle-button>\n`);
    });

    it('rewrites a static styleClass to class on p-iconfield', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-iconfield styleClass="my-iconfield"><input pInputText /></p-iconfield>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-iconfield class="my-iconfield"><input pInputText /></p-iconfield>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-iconfield', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-iconfield [styleClass]="myClass"><input pInputText /></p-iconfield>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-iconfield [class]="myClass"><input pInputText /></p-iconfield>\n`);
    });

    it('merges styleClass into an existing static class on p-iconfield', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-iconfield class="mb-8" styleClass="my-iconfield"><input pInputText /></p-iconfield>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-iconfield class="mb-8 my-iconfield"><input pInputText /></p-iconfield>\n`);
    });

    it('rewrites a static styleClass to class on p-inputicon', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputicon styleClass="my-inputicon" class="pi pi-user"></p-inputicon>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputicon class="pi pi-user my-inputicon"></p-inputicon>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inputicon', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputicon [styleClass]="myClass"></p-inputicon>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputicon [class]="myClass"></p-inputicon>\n`);
    });

    it('merges styleClass into an existing static class on p-inputicon', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputicon class="pi pi-user" styleClass="my-inputicon"></p-inputicon>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputicon class="pi pi-user my-inputicon"></p-inputicon>\n`);
    });

    it('rewrites a static styleClass to class on p-terminal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-terminal styleClass="my-terminal" prompt="$"></p-terminal>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-terminal class="my-terminal" prompt="$"></p-terminal>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-terminal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-terminal [styleClass]="myClass"></p-terminal>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-terminal [class]="myClass"></p-terminal>\n`);
    });

    it('merges styleClass into an existing static class on p-terminal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-terminal class="mb-8" styleClass="my-terminal"></p-terminal>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-terminal class="mb-8 my-terminal"></p-terminal>\n`);
    });

    it('rewrites a static styleClass to class on p-metergroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-metergroup [value]="value" styleClass="my-metergroup"></p-metergroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-metergroup [value]="value" class="my-metergroup"></p-metergroup>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-meterGroup and p-meter-group', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-meterGroup [value]="value" [styleClass]="myClass"></p-meterGroup>\n<p-meter-group [value]="value" [styleClass]="myClass"></p-meter-group>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-meterGroup [value]="value" [class]="myClass"></p-meterGroup>\n<p-meter-group [value]="value" [class]="myClass"></p-meter-group>\n`);
    });

    it('merges styleClass into an existing static class on p-metergroup', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-metergroup class="mb-8" styleClass="my-metergroup" [value]="value"></p-metergroup>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-metergroup class="mb-8 my-metergroup" [value]="value"></p-metergroup>\n`);
    });

    it('rewrites a static styleClass to class on p-dock', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dock [model]="items" styleClass="my-dock"></p-dock>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dock [model]="items" class="my-dock"></p-dock>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-dock', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dock [model]="items" [styleClass]="myClass"></p-dock>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dock [model]="items" [class]="myClass"></p-dock>\n`);
    });

    it('merges styleClass into an existing static class on p-dock', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-dock class="mb-8" styleClass="my-dock" [model]="items"></p-dock>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-dock class="mb-8 my-dock" [model]="items"></p-dock>\n`);
    });

    it('rewrites a static styleClass to class on p-accordion', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-accordion styleClass="my-accordion" [multiple]="true"></p-accordion>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion class="my-accordion" [multiple]="true"></p-accordion>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-accordion, but not on its panels', async () => {
        const runner = createMigrationRunner();
        const content = `<p-accordion [styleClass]="myClass"><p-accordion-panel styleClass="x"></p-accordion-panel></p-accordion>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion [class]="myClass"><p-accordion-panel styleClass="x"></p-accordion-panel></p-accordion>\n`);
    });

    it('merges styleClass into an existing static class on p-accordion', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-accordion class="mb-8" styleClass="my-accordion"></p-accordion>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion class="mb-8 my-accordion"></p-accordion>\n`);
    });

    it('rewrites a static styleClass to class on p-scrollpanel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrollpanel styleClass="my-scrollpanel" [step]="10"></p-scrollpanel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrollpanel class="my-scrollpanel" [step]="10"></p-scrollpanel>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on the p-scrollPanel and p-scroll-panel aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrollPanel [styleClass]="myClass"></p-scrollPanel>\n<p-scroll-panel [styleClass]="myClass"></p-scroll-panel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrollPanel [class]="myClass"></p-scrollPanel>\n<p-scroll-panel [class]="myClass"></p-scroll-panel>\n`);
    });

    it('merges styleClass into an existing static class on p-scrollpanel', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrollpanel class="mb-8" styleClass="my-scrollpanel"></p-scrollpanel>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrollpanel class="mb-8 my-scrollpanel"></p-scrollpanel>\n`);
    });

    it('rewrites a static styleClass to class on p-inputnumber', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputnumber [(ngModel)]="value" styleClass="w-full"></p-inputnumber>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputnumber [(ngModel)]="value" class="w-full"></p-inputnumber>\n`);
    });

    it('rewrites a bound [styleClass] to [class] on p-inputNumber', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-inputNumber [(ngModel)]="value" [styleClass]="myClass"></p-inputNumber>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-inputNumber [(ngModel)]="value" [class]="myClass"></p-inputNumber>\n`);
    });

    it('merges styleClass into an existing static class on p-input-number', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-input-number class="mb-8" styleClass="w-full" [(ngModel)]="value"></p-input-number>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-input-number class="mb-8 w-full" [(ngModel)]="value"></p-input-number>\n`);
    });

    it('reports nothing on a workspace with no usage of styleClass on the migrated selectors', async () => {
        const runner = createMigrationRunner();
        const infos: string[] = [];
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'info') {
                infos.push(entry.message);
            } else if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        await runner.runSchematic('styleclass-to-class', {}, createAppTree());
        expect(infos.join('\n')).toContain('No usages of styleClass on the migrated selectors were found to rewrite.');
        expect(warnings.join('\n')).toBe('');
    });

    it('does not rewrite tag-like text inside an unrelated quoted attribute value', async () => {
        const runner = createMigrationRunner();
        const content = `<div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('still rewrites a real tag that follows one embedded in an unrelated quoted attribute value', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('does not let a trailing backslash in an unrelated attribute value swallow a later real tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div title="ends with backslash\\"></div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div title="ends with backslash\\"></div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('does not let an apostrophe inside an HTML comment swallow a later real tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<!-- don't touch this --><p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<!-- don't touch this --><p-toast class="real"></p-toast>\n`);
    });

    it('does not let a comparison operator in an interpolation swallow a later real tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div>{{ count < 10 }} don't hide this</div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div>{{ count < 10 }} don't hide this</div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('does not let a comparison without whitespace in an interpolation swallow a later real tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div>{{count<limit}} don't hide this</div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div>{{count<limit}} don't hide this</div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('does not end an interpolation at a closing delimiter inside a string literal', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div>{{ '}}' + (count<limit) }} don't hide this</div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div>{{ '}}' + (count<limit) }} don't hide this</div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('does not let an escaped quote inside an interpolation string literal hide a later real tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div>{{ 'it\\'s }}' + (count<limit) }} don't hide this</div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div>{{ 'it\\'s }}' + (count<limit) }} don't hide this</div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('still migrates a real tag that follows an unterminated interpolation opener in text', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<div>use {{ to interpolate</div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<div>use {{ to interpolate</div>\n<p-toast class="real"></p-toast>\n`);
    });

    it('still ignores a tag name inside a quoted attribute value that follows a closing tag', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<span>a</span><div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n<p-toast styleClass="real"></p-toast>\n`
        });
        const result = await runner.runSchematic('styleclass-to-class', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<span>a</span><div [innerHTML]="'<p-toast styleClass=foo></p-toast>'"></div>\n<p-toast class="real"></p-toast>\n`);
    });
});
