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

import CreateButton from './CreateButton.vue';

describe('CreateButton', () => {
  let destroy;
  let createButton;
  let openmct;
  let typeDefinitions;

  beforeEach(() => {
    typeDefinitions = {
      zebra: { name: 'Zebra', creatable: true, cssClass: 'icon-zebra', description: 'Z' },
      hidden: { name: 'Hidden', creatable: false, cssClass: 'icon-hidden', description: 'H' },
      apple: { name: 'Apple', creatable: true, cssClass: 'icon-apple', description: 'A' }
    };

    openmct = {
      types: {
        listKeys: () => Object.keys(typeDefinitions),
        get: (key) => ({ definition: typeDefinitions[key] })
      },
      editor: {
        isEditing: () => false,
        on: () => {},
        off: () => {}
      }
    };

    spyOn(console, 'warn').and.callThrough();

    const mounted = mount(
      {
        components: { CreateButton },
        provide: { openmct },
        template: '<CreateButton ref="createButton" />'
      },
      {
        configureApp(app) {
          app.config.warnRecursiveComputed = true;
        }
      }
    );
    destroy = mounted.destroy;
    createButton = mounted.vNode.componentInstance.$refs.createButton;
  });

  afterEach(() => {
    destroy();
  });

  it('sorts creatable types by name without mutating component state or warning', () => {
    const sortedItems = createButton.sortedItems;

    expect(sortedItems.map((item) => item.name)).toEqual(['Apple', 'Zebra']);

    const computedWarnings = console.warn.calls
      .allArgs()
      .filter((args) => args.some((arg) => String(arg).includes('Computed is still dirty')));
    expect(computedWarnings).toEqual([]);
  });

  it('leaves component state unchanged when sortedItems is evaluated', () => {
    const dataBefore = JSON.parse(JSON.stringify(createButton.$data));
    const sortedItems = createButton.sortedItems;

    expect(sortedItems.map((item) => item.name)).toEqual(['Apple', 'Zebra']);
    expect(createButton.$data).toEqual(dataBefore);
  });
});
