import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Trophy, Award, TrendingUp } from 'lucide-react';

export const FarmerHealthScore = () => {
    const score = 85; // Mocked score for demo
    const circumference = 2 * Math.PI * 56;
    const offset = circumference - (score / 100) * circumference;

    return (
        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-100 shadow-sm">
            <CardHeader className="pb-2">
                <CardTitle className="flex items-center gap-2 text-lg text-green-800">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Farmer Health Score
                </CardTitle>
            </CardHeader>
            <CardContent>
                <div className="flex items-center justify-between gap-4">
                    <div className="relative h-32 w-32 flex-shrink-0 flex items-center justify-center">
                        {/* SVG Ring */}
                        <svg className="h-full w-full transform -rotate-90">
                            <circle
                                cx="64" cy="64" r="56"
                                stroke="currentColor" strokeWidth="12"
                                fill="transparent"
                                className="text-green-200/50"
                            />
                            <circle
                                cx="64" cy="64" r="56"
                                stroke="currentColor" strokeWidth="12"
                                fill="transparent"
                                strokeDasharray={circumference}
                                strokeDashoffset={offset}
                                strokeLinecap="round"
                                className="text-green-600 transition-all duration-1000 ease-out"
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                            <span className="text-3xl font-bold text-green-700">{score}</span>
                            <span className="text-xs font-medium text-green-600">Excellent</span>
                        </div>
                    </div>

                    <div className="flex-1 space-y-3">
                        <div className="flex items-center gap-3 p-2 bg-white/80 rounded-lg backdrop-blur-sm shadow-sm border border-green-100/50">
                            <div className="p-1.5 bg-yellow-100 rounded-full">
                                <Trophy className="h-4 w-4 text-yellow-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800">Gold Farmer</p>
                                <p className="text-[10px] text-muted-foreground">Top 5% in region</p>
                            </div>
                        </div>
                        <div className="flex items-center gap-3 p-2 bg-white/80 rounded-lg backdrop-blur-sm shadow-sm border border-green-100/50">
                            <div className="p-1.5 bg-blue-100 rounded-full">
                                <Award className="h-4 w-4 text-blue-600" />
                            </div>
                            <div>
                                <p className="text-sm font-semibold text-gray-800">Fraud Free</p>
                                <p className="text-[10px] text-muted-foreground">3 years streak</p>
                            </div>
                        </div>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
};
