package com.zavrynta.editor.core

import org.junit.Assert.assertEquals
import org.junit.Assert.assertNotEquals
import org.junit.Test

class TimelineEngineTest {
    private fun document(): TimelineDocument {
        val first = Clip(id = "a", sourceUri = "content://one", sourceOutUs = 10_000_000)
        val second = Clip(id = "b", sourceUri = "content://two", sourceOutUs = 5_000_000, timelineStartUs = 10_000_000)
        return TimelineDocument(tracks = listOf(Track(id = "v1", name = "Video 1", kind = TrackKind.VIDEO, clips = listOf(first, second))))
    }

    @Test fun splitCreatesTwoAdjacentSegments() {
        val result = TimelineEngine.splitClip(document(), "v1", "a", 4_000_000)
        val clips = result.tracks.single().clips.sortedBy { it.timelineStartUs }
        assertEquals(2, clips.size + 0) // second original remains; first becomes two segments
        val left = clips.first { it.timelineStartUs == 0L }
        val right = clips.first { it.timelineStartUs == 4_000_000L }
        assertEquals(4_000_000L, left.durationUs)
        assertEquals(4_000_000L, right.timelineStartUs)
        assertEquals(left.sourceOutUs, right.sourceInUs)
        assertNotEquals(left.id, right.id)
    }

    @Test fun rippleDeleteClosesOnlyTheFollowingGapOnThatTrack() {
        val result = TimelineEngine.rippleDelete(document(), "v1", "a")
        val remaining = result.tracks.single().clips.single()
        assertEquals(0L, remaining.timelineStartUs)
    }

    @Test fun easingInterpolationProducesExpectedValues() {
        val frames = listOf(
            Keyframe(0, 0.0, Interpolation.LINEAR),
            Keyframe(100, 10.0, Interpolation.LINEAR)
        )
        assertEquals(5.0, TimelineEngine.evaluate(frames, 50), 0.0001)
        val easeIn = frames.map { it.copy(interpolation = Interpolation.EASE_IN) }
        assertEquals(2.5, TimelineEngine.evaluate(easeIn, 50), 0.0001)
    }

    @Test(expected = IllegalArgumentException::class)
    fun invalidFrameRateIsRejected() {
        TimelineDocument(frameRate = 0)
    }
}
