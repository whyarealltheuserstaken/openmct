/*****************************************************************************
 * Open MCT, Copyright (c) 2014-2024, United States Government
 * as represented by the Administrator of the National Aeronautics and Space
 * Administration. All rights reserved.
 *
 * Open MCT is licensed under the Apache License, Version 2.0 (the
 * "License"); you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 * http://www.apache.org/licenses/LICENSE-2.0.
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS, WITHOUT
 * WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied. See the
 * License for the specific language governing permissions and limitations
 * under the License.
 *
 * Open MCT includes source code licensed under additional open source
 * licenses. See the Open Source Licenses file (LICENSES.md) included with
 * this source code distribution or the Licensing information page available
 * at runtime from the About dialog for additional information.
 *****************************************************************************/

import mount from 'utils/mount';
import { createOpenMct, resetApplicationState } from 'utils/testing';
import { nextTick } from 'vue';

import PlotVuePlugin from '@/plugins/plot/plugin.js';

import BrowseBar from './BrowseBar.vue';

describe('BrowseBar', () => {
  let openmct;
  let destroy;
  let browseBar;
  let domainObject;

  beforeEach((done) => {
    openmct = createOpenMct();
    openmct.install(new PlotVuePlugin());
    openmct.types.addType('test-telemetry', {
      name: 'Test Telemetry',
      cssClass: 'icon-telemetry'
    });

    domainObject = {
      name: 'Sine Wave',
      type: 'test-telemetry',
      identifier: {
        namespace: '',
        key: 'sine-wave'
      },
      telemetry: {
        values: [
          {
            key: 'utc',
            name: 'Time',
            hints: { domain: 1 }
          },
          {
            key: 'value',
            name: 'Value',
            hints: { range: 1 }
          }
        ]
      }
    };

    openmct.on('start', () => {
      openmct.router.path = [domainObject];
      done();
    });
    openmct.startHeadless();
  });

  afterEach(() => {
    if (destroy) {
      destroy();
    }

    return resetApplicationState(openmct);
  });

  it('does not mutate telemetry metadata or emit Vue computed warnings when listing views', async () => {
    spyOn(console, 'warn').and.callThrough();

    const mounted = mount(
      {
        components: { BrowseBar },
        provide: { openmct },
        template: '<BrowseBar ref="browseBar" />'
      },
      {
        configureApp(app) {
          app.config.warnRecursiveComputed = true;
        }
      }
    );
    destroy = mounted.destroy;
    browseBar = mounted.vNode.componentInstance.$refs.browseBar;

    const expectedTelemetry = JSON.parse(JSON.stringify(domainObject.telemetry));

    browseBar.domainObject = domainObject;
    await nextTick();

    const views = browseBar.views;

    expect(views.some((view) => view.key === 'plot-single')).toBeTrue();
    expect(domainObject.telemetry).toEqual(expectedTelemetry);
    expect(domainObject.telemetry.values[0].source).toBeUndefined();
    expect(domainObject.telemetry.values[0].hints.priority).toBeUndefined();

    const computedWarnings = console.warn.calls
      .allArgs()
      .filter((args) => args.some((arg) => String(arg).includes('Computed is still dirty')));
    expect(computedWarnings).toEqual([]);
  });
});
