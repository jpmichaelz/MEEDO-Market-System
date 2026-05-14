import React from 'react';
import { ANNUAL_GROSS_INCOME_OPTIONS } from './common/constants';
import { InfoIcon, ReviewItem } from './common/SharedComponents';
import { formatCurrency } from './common/utils';
import SelectedStallDisplay from './SelectedStallDisplay';
import type { ReviewStepProps } from './types';

const ReviewStep: React.FC<ReviewStepProps> = ({ vendorData }) => (
    <div className="space-y-4">
        <div className="flex flex-col gap-1">
            <h2 className="text-lg font-bold text-gray-900 leading-none">
                Submit & Review
            </h2>
            <p className="text-xs text-muted-foreground">
                Verify your application details before final submission
            </p>
        </div>

        <div className="bg-white border rounded-xl shadow-sm overflow-hidden">
            <div className="bg-muted/30 px-4 py-2 border-b">
                <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                    Final Summary
                </h3>
            </div>
            <div className="p-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-4">
                    {/* Column 1: Identity */}
                    <div className="space-y-3">
                        <ReviewItem
                            label="Full Name"
                            value={vendorData?.name}
                        />
                        <ReviewItem
                            label="Birthdate"
                            value={vendorData?.birthdate}
                        />
                        <ReviewItem
                            label="Address"
                            value={vendorData?.address}
                        />
                    </div>

                    {/* Column 2: Status & Career */}
                    <div className="space-y-3 uppercase">
                        <ReviewItem
                            label="Occupation"
                            value={vendorData?.occupation}
                        />
                        <ReviewItem
                            label="Annual Income"
                            value={
                                ANNUAL_GROSS_INCOME_OPTIONS.find(
                                    (opt) =>
                                        opt.value ===
                                        vendorData?.annualGrossIncome,
                                )?.label ||
                                (vendorData?.annualGrossIncome
                                    ? formatCurrency(
                                          vendorData.annualGrossIncome,
                                      )
                                    : '—')
                            }
                        />
                        <ReviewItem
                            label="Civil Status"
                            value={vendorData?.civilStatus}
                        />
                    </div>

                    {/* Column 3: Contact & Stall */}
                    <div className="space-y-3">
                        <ReviewItem
                            label="Contact Number"
                            value={vendorData?.contact_number}
                        />
                        <div className="pt-2 border-t border-dashed">
                            <div className="space-y-2">
                                <label className="text-[10px] font-bold text-primary uppercase tracking-tight">
                                    Selected Stall
                                </label>
                                <SelectedStallDisplay
                                    selectedStall={vendorData?.selectedStall}
                                />
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>

        <div className="bg-blue-50 border border-blue-100 rounded-lg p-3">
            <div className="flex gap-2.5 items-start">
                <div className="text-blue-600">
                    <InfoIcon />
                </div>
                <p className="text-[11px] leading-relaxed text-blue-800 font-medium">
                    By clicking submit, you certify that all information
                    provided is true and accurate. Your application will undergo
                    administrative verification.
                </p>
            </div>
        </div>
    </div>
);

export default ReviewStep;
