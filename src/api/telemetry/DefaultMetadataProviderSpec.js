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

import DefaultMetadataProvider from './DefaultMetadataProvider.js';

describe('DefaultMetadataProvider', () => {
  let openmct;
  let provider;

  beforeEach(() => {
    openmct = {
      types: jasmine.createSpyObj('typeRegistry', ['get'])
    };
    provider = new DefaultMetadataProvider(openmct);
  });

  it('does not mutate domain object telemetry when merging type metadata', () => {
    const domainObject = {
      type: 'test-telemetry',
      telemetry: {
        values: [
          {
            key: 'value',
            name: 'Value',
            hints: { range: 1 }
          }
        ]
      }
    };
    const originalTelemetry = domainObject.telemetry;
    const originalValues = domainObject.telemetry.values;

    openmct.types.get.and.returnValue({
      definition: {
        telemetry: {
          values: [
            {
              key: 'utc',
              name: 'Time',
              hints: { domain: 1 }
            }
          ]
        }
      }
    });

    const metadata = provider.getMetadata(domainObject);

    expect(domainObject.telemetry).toBe(originalTelemetry);
    expect(domainObject.telemetry.values).toBe(originalValues);
    expect(domainObject.telemetry.values[0].key).toBe('value');
    expect(metadata.values[0].key).toBe('utc');
  });

  it('does not add a values array onto the domain object for legacy type metadata', () => {
    const domainObject = {
      type: 'legacy-telemetry',
      telemetry: {
        domains: [{ key: 'utc', name: 'Time' }],
        ranges: [{ key: 'value', name: 'Value' }]
      }
    };

    openmct.types.get.and.returnValue({
      definition: {
        telemetry: {
          domains: [{ key: 'utc', name: 'Time' }],
          ranges: [{ key: 'value', name: 'Value' }]
        }
      }
    });

    const metadata = provider.getMetadata(domainObject);

    expect(domainObject.telemetry.values).toBeUndefined();
    expect(metadata.values.length).toBeGreaterThan(0);
  });
});
