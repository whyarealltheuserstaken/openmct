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

import ObjectSearchResult from '../../ui/layout/search/ObjectSearchResult.vue';

describe('Path hover tooltips', () => {
  let openmct;
  let parent;
  let destroy;
  let mockFolderObject;
  let mockTopObject;
  let resolveOriginalPath;
  let originalPathPromise;

  beforeEach((done) => {
    openmct = createOpenMct();
    mockTopObject = {
      type: 'root',
      name: 'Top Folder',
      identifier: {
        key: 'topObject',
        namespace: ''
      }
    };
    mockFolderObject = {
      type: 'folder',
      name: 'Test Folder',
      location: 'topObject',
      identifier: {
        key: 'someFolder',
        namespace: ''
      }
    };
    mockFolderObject.objectPath = [mockFolderObject, mockTopObject];

    openmct.on('start', async () => {
      spyOn(openmct.objects, 'getOriginalPath').and.resolveTo([mockFolderObject, mockTopObject]);

      parent = document.createElement('div');
      document.body.appendChild(parent);
      const mounted = mount(
        {
          components: {
            ObjectSearchResult
          },
          provide: {
            openmct
          },
          data() {
            return {
              result: mockFolderObject
            };
          },
          template: '<ObjectSearchResult :result="result" />'
        },
        {
          element: parent
        }
      );
      destroy = mounted.destroy;
      await nextTick();
      done();
    });
    openmct.startHeadless();
  });

  afterEach(() => {
    destroy();
    parent.remove();
    document.querySelectorAll('[role="tooltip"]').forEach((tooltipElement) => {
      tooltipElement.remove();
    });

    return resetApplicationState(openmct);
  });

  function getResultTitle() {
    return parent.querySelector('.c-gsearch-result__title');
  }

  function hoverResultWithCtrl() {
    getResultTitle().dispatchEvent(
      new MouseEvent('mouseover', {
        bubbles: true,
        cancelable: true,
        ctrlKey: true
      })
    );
  }

  function leaveResult() {
    getResultTitle().dispatchEvent(
      new MouseEvent('mouseleave', {
        bubbles: true,
        cancelable: true
      })
    );
  }

  function delayOriginalPath() {
    originalPathPromise = new Promise((resolve) => {
      resolveOriginalPath = () => {
        resolve([mockFolderObject, mockTopObject]);
      };
    });
    openmct.objects.getOriginalPath.and.returnValue(originalPathPromise);
  }

  function getVisibleTooltip() {
    return document.querySelector('[role="tooltip"]');
  }

  async function showPathTooltip() {
    hoverResultWithCtrl();
    await Promise.resolve();
    await nextTick();
  }

  it('shows a path tooltip when ctrl-hovering a search result', async () => {
    await showPathTooltip();

    expect(getVisibleTooltip()).not.toBeNull();
    expect(getVisibleTooltip().innerText).toContain('Test Folder');
  });

  it('does not show a tooltip if the pointer leaves before the path resolves', async () => {
    delayOriginalPath();
    hoverResultWithCtrl();
    leaveResult();
    resolveOriginalPath();
    await originalPathPromise;
    await nextTick();

    expect(getVisibleTooltip()).toBeNull();
  });

  it('does not show a tooltip if the hovered element unmounts before the path resolves', async () => {
    delayOriginalPath();
    hoverResultWithCtrl();
    destroy();
    destroy = () => {};
    resolveOriginalPath();
    await originalPathPromise;
    await nextTick();

    expect(getVisibleTooltip()).toBeNull();
  });

  it('hides a visible path tooltip when the hovered element unmounts', async () => {
    await showPathTooltip();
    expect(getVisibleTooltip()).not.toBeNull();

    destroy();
    destroy = () => {};
    await nextTick();

    expect(getVisibleTooltip()).toBeNull();
  });

  it('hides a visible path tooltip when Control is released', async () => {
    await showPathTooltip();
    expect(getVisibleTooltip()).not.toBeNull();

    window.dispatchEvent(
      new KeyboardEvent('keyup', {
        key: 'Control',
        bubbles: true
      })
    );
    await nextTick();

    expect(getVisibleTooltip()).toBeNull();
  });

  it('hides a visible path tooltip when Meta is released', async () => {
    await showPathTooltip();
    expect(getVisibleTooltip()).not.toBeNull();

    window.dispatchEvent(
      new KeyboardEvent('keyup', {
        key: 'Meta',
        bubbles: true
      })
    );
    await nextTick();

    expect(getVisibleTooltip()).toBeNull();
  });

  it('hides a visible path tooltip when the window loses focus', async () => {
    await showPathTooltip();
    expect(getVisibleTooltip()).not.toBeNull();

    window.dispatchEvent(new Event('blur'));
    await nextTick();

    expect(getVisibleTooltip()).toBeNull();
  });
});
