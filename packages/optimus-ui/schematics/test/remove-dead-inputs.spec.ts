import { describe, expect, it } from 'vitest';
import { createAppTree, createMigrationRunner } from './helpers';

describe('remove-dead-inputs', () => {
    it('removes showTransformOptions/hideTransformOptions/showTransitionOptions/hideTransitionOptions from p-toast', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast showTransformOptions="translateY(100%)" [hideTransformOptions]="hideTf" showTransitionOptions="300ms" hideTransitionOptions="250ms" [life]="3000"></p-toast>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const html = result.readContent('/src/app/app.html');
        expect(html).not.toContain('TransformOptions');
        expect(html).not.toContain('TransitionOptions');
        expect(html).toBe(`<p-toast [life]="3000"></p-toast>\n`);
    });

    it('removes the same inputs from p-toastItem', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toastItem [showTransformOptions]="a" [hideTransformOptions]="b" [message]="msg"></p-toastItem>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toastItem [message]="msg"></p-toastItem>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-message', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-message showTransitionOptions="300ms" [hideTransitionOptions]="hideTf" [severity]="'info'"></p-message>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const html = result.readContent('/src/app/app.html');
        expect(html).not.toContain('TransitionOptions');
        expect(html).toBe(`<p-message [severity]="'info'"></p-message>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-overlay', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-overlay [(visible)]="visible" showTransitionOptions=".12s ease" [hideTransitionOptions]="hideTf"></p-overlay>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const html = result.readContent('/src/app/app.html');
        expect(html).not.toContain('TransitionOptions');
        expect(html).toBe(`<p-overlay [(visible)]="visible"></p-overlay>\n`);
    });

    it('removes autofocus/inputId from p-togglebutton', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-togglebutton autofocus inputId="toggle" [(ngModel)]="checked"></p-togglebutton>\n<p-togglebutton [autofocus]="focus" [inputId]="id" onLabel="On"></p-togglebutton>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-togglebutton [(ngModel)]="checked"></p-togglebutton>\n<p-togglebutton onLabel="On"></p-togglebutton>\n`);
    });

    it('removes autofocus/inputId from the p-toggleButton and p-toggle-button aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toggleButton [autofocus]="true"></p-toggleButton>\n<p-toggle-button inputId="toggle"></p-toggle-button>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toggleButton></p-toggleButton>\n<p-toggle-button></p-toggle-button>\n`);
    });

    it('keeps autofocus/inputId on other selectors and does not report their programmatic usages', async () => {
        const runner = createMigrationRunner();
        const html = `<p-checkbox autofocus inputId="check"></p-checkbox>\n`;
        const ts = `import { Component } from '@angular/core';

@Component({ selector: 'app-x', template: '' })
export class XComponent {
    focus(el: HTMLInputElement) {
        return el.autofocus;
    }
}
`;
        const tree = createAppTree({ '/src/app/app.html': html, '/src/app/x.component.ts': ts });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(html);
        expect(result.readContent('/src/app/x.component.ts')).toBe(ts);
        expect(warnings.join('\n')).toBe('');
    });

    it('removes transitionOptions from p-fieldset, but not from other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-fieldset legend="L" transitionOptions="300ms"></p-fieldset>\n<p-fieldset [transitionOptions]="t" [toggleable]="true"></p-fieldset>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-fieldset legend="L"></p-fieldset>\n<p-fieldset [toggleable]="true"></p-fieldset>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-scrolltop and its aliases', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-scrolltop [threshold]="100" showTransitionOptions=".3s" [hideTransitionOptions]="hide"></p-scrolltop>\n<p-scrollTop showTransitionOptions=".3s" target="parent"></p-scrollTop>\n<p-scroll-top [showTransitionOptions]="show" hideTransitionOptions=".3s" />\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-scrolltop [threshold]="100"></p-scrolltop>\n<p-scrollTop target="parent"></p-scrollTop>\n<p-scroll-top />\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes transitionOptions from p-accordion, but not from its panels or other selectors', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-accordion value="0" transitionOptions="300ms"></p-accordion>\n<p-accordion [transitionOptions]="t" [multiple]="true"><p-accordion-panel value="0"></p-accordion-panel></p-accordion>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-accordion value="0"></p-accordion>\n<p-accordion [multiple]="true"><p-accordion-panel value="0"></p-accordion-panel></p-accordion>\n<p-dialog transitionOptions="150ms"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-popover', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-popover #op showTransitionOptions=".3s" [hideTransitionOptions]="hide" [dismissable]="true"></p-popover>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-popover #op [dismissable]="true"></p-popover>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-galleria', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-galleria [value]="images" showTransitionOptions=".3s" [hideTransitionOptions]="hide" [numVisible]="5"></p-galleria>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-galleria [value]="images" [numVisible]="5"></p-galleria>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes showTransitionOptions/hideTransitionOptions from p-image', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-image [src]="src" showTransitionOptions=".3s" [hideTransitionOptions]="hide" [preview]="true"></p-image>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-image [src]="src" [preview]="true"></p-image>\n<p-dialog showTransitionOptions=".3s"></p-dialog>\n`);
    });

    it('removes labelPosition/min/max from p-meterGroupLabel and its alias', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-meterGroupLabel [value]="value" labelPosition="end" [min]="0" [max]="max" labelOrientation="vertical"></p-meterGroupLabel>\n<p-metergrouplabel [value]="value" [labelPosition]="position" min="0" />\n<p-metergroup [value]="value" labelPosition="start" [min]="0" [max]="200"></p-metergroup>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(
            `<p-meterGroupLabel [value]="value" labelOrientation="vertical"></p-meterGroupLabel>\n<p-metergrouplabel [value]="value" />\n<p-metergroup [value]="value" labelPosition="start" [min]="0" [max]="200"></p-metergroup>\n`
        );
    });

    it('does not report labelPosition/min/max as leftovers, since they are still live on other components', async () => {
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({ '/src/app/app.component.ts': `const max = this.meterGroup.max;\nthis.slider.min = 0;\n` });
        await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(warnings.join('\n')).toBe('');
    });

    it('does not report transitionOptions as a leftover, since it is still live on other components', async () => {
        const runner = createMigrationRunner();
        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });
        const tree = createAppTree({ '/src/app/app.component.ts': `this.dialog.transitionOptions = '150ms';\n` });
        await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(warnings).toEqual([]);
    });

    it('does not remove a similarly-named attribute on an unrelated selector', async () => {
        const runner = createMigrationRunner();
        const content = `<p-other showTransformOptions="x"></p-other>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('does not remove a bare attribute name that only shares a suffix (data-showTransformOptions)', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast data-showTransformOptions="x" [life]="3000"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('does not corrupt a dead input name that only appears as text inside a different attribute value', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast [tooltip]="'toggle the showTransformOptions flag'" [life]="3000"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(content);
    });

    it('removes the canonical bind- form of a dead input binding', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.html': `<p-toast bind-showTransformOptions="transform" bind-hideTransitionOptions="'250ms'" position="top-right"></p-toast>\n<p-galleria [value]="images" bind-showTransitionOptions="duration"></p-galleria>\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast position="top-right"></p-toast>\n<p-galleria [value]="images"></p-galleria>\n`);
    });

    it('removes the canonical bind- form inside an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/app.ts': `import { Component } from '@angular/core';\n@Component({ template: \`<p-message bind-showTransitionOptions="duration" severity="info"></p-message>\` })\nexport class App {\n    duration = '300ms';\n}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.ts')).toContain('<p-message severity="info"></p-message>');
    });

    it('does not remove an attribute that only ends with the bind- form (data-bind-showTransformOptions)', async () => {
        const runner = createMigrationRunner();
        const original = `<p-toast data-bind-showTransformOptions="x" bind-showTransformOptionsExtra="y"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': original });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(original);
    });

    it('removes an unquoted bare-value attribute (showTransformOptions=translateY)', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast showTransformOptions=translateY [life]="3000"></p-toast>\n`;
        const tree = createAppTree({ '/src/app/app.html': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/app.html')).toBe(`<p-toast [life]="3000"></p-toast>\n`);
    });

    it('removes the bindings inside an inline component template', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` +
                '@Component({\n' +
                "    selector: 'app-card',\n" +
                '    template: `<p-toast showTransformOptions="translateY(100%)" [life]="3000"></p-toast>`\n' +
                '})\n' +
                `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).not.toContain('showTransformOptions');
        expect(ts).toContain('<p-toast [life]="3000"></p-toast>');
    });

    it('reports a leftover for a programmatic property access, without modifying the file', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component, ViewChild } from '@angular/core';\n` +
            `import { Toast } from '@openng/optimus-ui/toast';\n\n` +
            `@Component({ selector: 'app-x', template: '' })\n` +
            `export class XComponent {\n` +
            `    @ViewChild(Toast) toast!: Toast;\n\n` +
            `    ngAfterViewInit() {\n` +
            `        console.log(this.toast.showTransformOptions);\n` +
            `    }\n` +
            `}\n`;
        const tree = createAppTree({ '/src/app/x.component.ts': content });

        const warnings: string[] = [];
        runner.logger.subscribe((entry) => {
            if (entry.level === 'warn') {
                warnings.push(entry.message);
            }
        });

        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/x.component.ts')).toBe(content);
        const combined = warnings.join('\n');
        expect(combined).toContain('showTransformOptions');
        expect(combined).toContain('/src/app/x.component.ts:9');
    });

    it('does not rewrite non-template string literals in TypeScript', async () => {
        const runner = createMigrationRunner();
        const content = `export const label = '<p-toast showTransformOptions="x"></p-toast>';\n`;
        const tree = createAppTree({ '/src/app/config.ts': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/config.ts')).toBe(content);
    });

    it('removes a dead input inside a double-quoted inline template whose HTML attributes need escaped quotes', async () => {
        const runner = createMigrationRunner();
        const tree = createAppTree({
            '/src/app/card.component.ts':
                `import { Component } from '@angular/core';\n` +
                '@Component({\n' +
                "    selector: 'app-card',\n" +
                '    template: "<p-toast showTransformOptions=\\"translateY(100%)\\" [life]=\\"3000\\"></p-toast>"\n' +
                '})\n' +
                `export class CardComponent {}\n`
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        const ts = result.readContent('/src/app/card.component.ts');
        expect(ts).not.toContain('showTransformOptions');
        expect(ts).toContain('template: "<p-toast [life]=\\"3000\\"></p-toast>"');
    });

    it('does not rewrite a `template` property nested inside providers metadata', async () => {
        const runner = createMigrationRunner();
        const content =
            `import { Component } from '@angular/core';\n` +
            '@Component({\n' +
            "    selector: 'app-card',\n" +
            '    template: \'<p-toast [life]="3000"></p-toast>\',\n' +
            "    providers: [{ provide: 'TPL', useValue: { template: '<p-toast showTransformOptions=\"x\"></p-toast>' } }]\n" +
            '})\n' +
            `export class CardComponent {}\n`;
        const tree = createAppTree({ '/src/app/card.component.ts': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/card.component.ts')).toBe(content);
    });

    it('does not rewrite a `template` property belonging to a non-Component decorator', async () => {
        const runner = createMigrationRunner();
        const content = `function CustomDecorator(config: { template: string }) {\n` + '    return () => {};\n' + '}\n\n' + '@CustomDecorator({ template: \'<p-toast showTransformOptions="x"></p-toast>\' })\n' + `export class NotAComponent {}\n`;
        const tree = createAppTree({ '/src/app/not-a-component.ts': content });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/src/app/not-a-component.ts')).toBe(content);
    });

    it('does not touch node_modules or dist', async () => {
        const runner = createMigrationRunner();
        const content = `<p-toast showTransformOptions="x"></p-toast>\n`;
        const tree = createAppTree({
            '/node_modules/pkg/tpl.html': content,
            '/dist/app/tpl.html': content
        });
        const result = await runner.runSchematic('remove-dead-inputs', {}, tree);
        expect(result.readContent('/node_modules/pkg/tpl.html')).toBe(content);
        expect(result.readContent('/dist/app/tpl.html')).toBe(content);
    });

    it('reports nothing on a workspace with no usage of the removed inputs', async () => {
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
        await runner.runSchematic('remove-dead-inputs', {}, createAppTree());
        expect(infos.join('\n')).toContain('No bindings for the removed inputs were found to remove.');
        expect(warnings.join('\n')).toBe('');
    });
});
