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

const MODIFIER_KEYS = ['Control', 'Meta'];

const tooltipHelpers = {
  created() {
    this.toolTipRequestId = 0;
    this.activeToolTipRequestId = undefined;
    this.toolTipDismissListenersAdded = false;
  },
  beforeUnmount() {
    this.hideToolTip();
  },
  methods: {
    async getTelemetryPathString(telemetryIdentifier) {
      let telemetryPathString = '';
      if (!this.domainObject?.identifier) {
        return;
      }
      const telemetryPath = await this.openmct.objects.getTelemetryPath(
        this.domainObject.identifier,
        telemetryIdentifier
      );
      if (telemetryPath.length) {
        telemetryPathString = telemetryPath.join(' / ');
      }
      return telemetryPathString;
    },
    async getObjectPath(objectIdentifier) {
      if (!objectIdentifier && !this.domainObject) {
        return;
      }
      const domainObjectIdentifier = objectIdentifier || this.domainObject.identifier;
      const objectPathList = await this.openmct.objects.getOriginalPath(domainObjectIdentifier);
      objectPathList.pop();
      return objectPathList
        .map((pathItem) => pathItem.name)
        .reverse()
        .join(' / ');
    },
    beginToolTip() {
      this.toolTipRequestId += 1;
      this.activeToolTipRequestId = this.toolTipRequestId;
      this.addToolTipDismissListeners();

      return this.activeToolTipRequestId;
    },
    isActiveToolTipRequest(toolTipRequestId) {
      return (
        toolTipRequestId === this.activeToolTipRequestId &&
        this.activeToolTipRequestId === this.toolTipRequestId
      );
    },
    buildToolTip(tooltipText, tooltipLocation, elementRef, cssClasses, toolTipRequestId) {
      if (!this.isActiveToolTipRequest(toolTipRequestId)) {
        return;
      }
      if (!tooltipText || tooltipText.length < 1) {
        return;
      }
      let parentElement = this.$refs[elementRef];
      if (Array.isArray(parentElement)) {
        parentElement = parentElement[0];
      }
      if (!parentElement) {
        return;
      }
      this.tooltip = this.openmct.tooltips.tooltip({
        toolTipText: tooltipText,
        toolTipLocation: tooltipLocation,
        parentElement: parentElement,
        cssClasses
      });
    },
    hideToolTip() {
      this.toolTipRequestId += 1;
      this.activeToolTipRequestId = undefined;
      this.removeToolTipDismissListeners();
      this.tooltip?.destroy();
      this.tooltip = null;
    },
    addToolTipDismissListeners() {
      if (this.toolTipDismissListenersAdded) {
        return;
      }

      this.onToolTipModifierKeyUp = (event) => {
        if (MODIFIER_KEYS.includes(event.key)) {
          this.hideToolTip();
        }
      };
      this.onToolTipWindowBlur = () => {
        this.hideToolTip();
      };

      window.addEventListener('keyup', this.onToolTipModifierKeyUp);
      window.addEventListener('blur', this.onToolTipWindowBlur);
      this.toolTipDismissListenersAdded = true;
    },
    removeToolTipDismissListeners() {
      if (!this.toolTipDismissListenersAdded) {
        return;
      }

      window.removeEventListener('keyup', this.onToolTipModifierKeyUp);
      window.removeEventListener('blur', this.onToolTipWindowBlur);
      this.toolTipDismissListenersAdded = false;
    }
  }
};

export default tooltipHelpers;
