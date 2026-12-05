package com.growlink.backend.service;

import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.Map;

import org.junit.jupiter.api.Test;

class MatchingScoreCalculatorTest {
    private final MatchingWeights weights = new MatchingWeights(.40, .15, .15, .10, .08, .04, .03, .03, .02);
    private final MatchingScoreCalculator calculator = new MatchingScoreCalculator(weights);

    @Test
    void normalizesWeightsOverDimensionsWithAvailableData() {
        assertEquals(70, calculator.calculate(Map.of(MatchingDimension.SKILL, .7)));
        assertEquals(73, calculator.calculate(Map.of(MatchingDimension.SKILL, 1d, MatchingDimension.CATEGORY, 0d)));
    }

    @Test
    void clampsInvalidDimensionScoresAndHandlesNoData() {
        assertEquals(100, calculator.calculate(Map.of(MatchingDimension.SKILL, 1.7)));
        assertEquals(0, calculator.calculate(Map.of()));
    }
}