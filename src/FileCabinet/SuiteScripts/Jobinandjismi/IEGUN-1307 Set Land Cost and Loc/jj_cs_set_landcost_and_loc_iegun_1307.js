/**
 * @NApiVersion 2.x
 * @NScriptType ClientScript
 * @NModuleScope SameAccount
 */
/*************************************************************************************************************************
* 
* Client: IBS Electronics Group-USA-NS
* Jira Task: IEGUN-1307 Vendor Bill Line Subsidiary & Location Defaults
* 
*********************************************************************************************************************
*
* Author: Jobin & Jismi IT Services
* 
* Date Created : 15-September-2025
* 
* Description : Default Location on Vendor Bill line items. Set Landed Cost Catergory on Landed Cost Lines.
*
* REVISION HISTORY
* 
 * @version 1.0 : 15-September-2025 : Initial build for Vendor Bill by JJ0354
**************************************************************************************************************************/

define(['N/record', 'N/search'],
/**
 * @param{record} record
 * @param{search} search
 */
function(record, search) {
    
  
    /**
     * Validation function to be executed when sublist line is committed.
     *
     * @param {Object} scriptContext
     * @param {Record} scriptContext.currentRecord - Current form record
     * @param {string} scriptContext.sublistId - Sublist name
     *
     * @returns {boolean} Return true if sublist line is valid
     *
     * @since 2015.2
     */
    function validateLine(scriptContext) {
        try {
            if (scriptContext.sublistId === 'item') {
                let currentRecord = scriptContext.currentRecord;

                // Body-level fields
                let bodyLocation = currentRecord.getValue({ fieldId: 'location' });

                // Line-level fields
                let lineLocation = currentRecord.getCurrentSublistValue({
                    sublistId: 'item',
                    fieldId: 'location'
                });

                let itemId = currentRecord.getCurrentSublistValue({
                    sublistId: 'item',
                    fieldId: 'item'
                });

                
                // Default location if blank & subsidiary matches
                if (!!lineLocation == false && bodyLocation) {
                    console.log('Setting location on line to', location);
                    currentRecord.setCurrentSublistValue({
                        sublistId: 'item',
                        fieldId: 'location',
                        value: bodyLocation,
                        ignoreFieldChange: true,
                        forceSyncSourcing: true
                    });
                }

                // Auto-assign Landed Cost Category for "Other Charge" items
                if (itemId) {
                    let itemType = currentRecord.getCurrentSublistValue({
                        sublistId: 'item',
                        fieldId: 'itemtype'
                    });

                    if (itemType === 'OthCharge') {
                        let itemFields = search.lookupFields({
                            type: search.Type.ITEM,
                            id: itemId,
                            columns: ['custitem_landed_cost_category']
                        });

                        if (itemFields.custitem_landed_cost_category && itemFields.custitem_landed_cost_category.length > 0) {
                            currentRecord.setCurrentSublistValue({
                                sublistId: 'item',
                                fieldId: 'landedcostcategory',
                                value: itemFields.custitem_landed_cost_category[0].value,
                                ignoreFieldChange: true,
                                forceSyncSourcing: true
                            });
                        }
                    }
                }
            }
            return true;
        } catch (e) {
            console.log('Error in validateLine', e);
        }
    }

    
    return {
        validateLine: validateLine,
    };
    
});
