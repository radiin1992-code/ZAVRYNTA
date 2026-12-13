package com.zavrynta.editor.core

import java.util.UUID
import kotlin.math.pow

enum class TrackKind { VIDEO, IMAGE, AUDIO, TEXT, SHAPE, OVERLAY, ADJUSTMENT, EFFECT, MASK }
enum class Interpolation { LINEAR, EASE_IN, EASE_OUT, EASE_IN_OUT, STEP }

data class Keyframe(
    val timeUs: Long,
    val value: Double,
    val interpolation: Interpolation = Interpolation.LINEAR
)

data class Clip(
    val id: String = UUID.randomUUID().toString(),
    val sourceUri: String,
    val sourceInUs: Long = 0,
    val sourceOutUs: Long,
    val timelineStartUs: Long = 0,
    val playbackRate: Double = 1.0,
    val volume: Double = 1.0,
    val opacity: Double = 1.0,
    val positionX: Double = 0.0,
    val positionY: Double = 0.0,
    val scaleX: Double = 1.0,
    val scaleY: Double = 1.0,
    val rotationDegrees: Double = 0.0,
    val keyframes: Map<String, List<Keyframe>> = emptyMap()
) {
    init {
        require(sourceInUs >= 0)
        require(sourceOutUs > sourceInUs)
        require(timelineStartUs >= 0)
        require(playbackRate > 0.0 && playbackRate.isFinite())
        require(volume in 0.0..4.0)
        require(opacity in 0.0..1.0)
    }

    val sourceDurationUs: Long get() = sourceOutUs - sourceInUs
    val durationUs: Long get() = (sourceDurationUs / playbackRate).toLong().coerceAtLeast(1)
    val timelineEndUs: Long get() = timelineStartUs + durationUs
}

data class Track(
    val id: String = UUID.randomUUID().toString(),
    val name: String,
    val kind: TrackKind,
    val muted: Boolean = false,
    val solo: Boolean = false,
    val hidden: Boolean = false,
    val locked: Boolean = false,
    val clips: List<Clip> = emptyList()
)

data class TimelineDocument(
    val version: Int = 1,
    val frameRate: Int = 30,
    val width: Int = 1920,
    val height: Int = 1080,
    val tracks: List<Track> = emptyList()
) {
    init {
        require(frameRate in 1..240)
        require(width > 0 && height > 0)
    }
}

/** Immutable editing operations. Every method returns a new document or throws on invalid edits. */
object TimelineEngine {
    fun addTrack(document: TimelineDocument, track: Track): TimelineDocument {
        require(document.tracks.none { it.id == track.id }) { "Track already exists" }
        return document.copy(tracks = document.tracks + track)
    }

    fun addClip(document: TimelineDocument, trackId: String, clip: Clip): TimelineDocument =
        updateTrack(document, trackId) { track ->
            require(!track.locked) { "Track is locked" }
            require(track.clips.none { it.id == clip.id }) { "Clip already exists" }
            track.copy(clips = (track.clips + clip).sortedBy { it.timelineStartUs })
        }

    fun moveClip(document: TimelineDocument, trackId: String, clipId: String, newStartUs: Long): TimelineDocument {
        require(newStartUs >= 0)
        return updateTrack(document, trackId) { track ->
            require(!track.locked) { "Track is locked" }
            track.copy(clips = track.clips.map {
                if (it.id == clipId) it.copy(timelineStartUs = newStartUs) else it
            }.sortedBy { it.timelineStartUs })
        }
    }

    fun trimClip(
        document: TimelineDocument,
        trackId: String,
        clipId: String,
        newSourceInUs: Long,
        newSourceOutUs: Long
    ): TimelineDocument {
        return updateTrack(document, trackId) { track ->
            require(!track.locked) { "Track is locked" }
            track.copy(clips = track.clips.map { clip ->
                if (clip.id != clipId) clip else {
                    require(newSourceInUs >= 0 && newSourceOutUs <= clip.sourceOutUs + clip.sourceInUs)
                    require(newSourceOutUs > newSourceInUs)
                    clip.copy(sourceInUs = newSourceInUs, sourceOutUs = newSourceOutUs)
                }
            })
        }
    }

    /** Splits at timeline time. Returns the new document with left and right segments. */
    fun splitClip(document: TimelineDocument, trackId: String, clipId: String, atUs: Long): TimelineDocument {
        return updateTrack(document, trackId) { track ->
            require(!track.locked) { "Track is locked" }
            val original = track.clips.firstOrNull { it.id == clipId } ?: error("Clip not found")
            require(atUs > original.timelineStartUs && atUs < original.timelineEndUs) { "Split must be inside clip" }
            val elapsedTimeline = atUs - original.timelineStartUs
            val elapsedSource = (elapsedTimeline * original.playbackRate).toLong()
            val sourceSplit = (original.sourceInUs + elapsedSource).coerceIn(original.sourceInUs + 1, original.sourceOutUs - 1)
            val left = original.copy(sourceOutUs = sourceSplit)
            val right = original.copy(
                id = UUID.randomUUID().toString(),
                sourceInUs = sourceSplit,
                timelineStartUs = atUs
            )
            track.copy(clips = track.clips.filterNot { it.id == clipId } + left + right)
                .let { it.copy(clips = it.clips.sortedBy { c -> c.timelineStartUs }) }
        }
    }

    /** Removes the clip and closes the gap on this track only. */
    fun rippleDelete(document: TimelineDocument, trackId: String, clipId: String): TimelineDocument =
        updateTrack(document, trackId) { track ->
            require(!track.locked) { "Track is locked" }
            val removed = track.clips.firstOrNull { it.id == clipId } ?: error("Clip not found")
            track.copy(clips = track.clips.filterNot { it.id == clipId }.map { clip ->
                if (clip.timelineStartUs >= removed.timelineEndUs) {
                    clip.copy(timelineStartUs = clip.timelineStartUs - removed.durationUs)
                } else clip
            }.sortedBy { it.timelineStartUs })
        }

    fun reorderTrack(document: TimelineDocument, fromIndex: Int, toIndex: Int): TimelineDocument {
        require(fromIndex in document.tracks.indices && toIndex in document.tracks.indices)
        val mutable = document.tracks.toMutableList()
        val item = mutable.removeAt(fromIndex)
        mutable.add(toIndex, item)
        return document.copy(tracks = mutable)
    }

    fun evaluate(keyframes: List<Keyframe>, timeUs: Long, fallback: Double = 0.0): Double {
        if (keyframes.isEmpty()) return fallback
        val frames = keyframes.sortedBy { it.timeUs }
        if (timeUs <= frames.first().timeUs) return frames.first().value
        if (timeUs >= frames.last().timeUs) return frames.last().value
        val rightIndex = frames.indexOfFirst { it.timeUs >= timeUs }
        val left = frames[rightIndex - 1]
        val right = frames[rightIndex]
        if (left.interpolation == Interpolation.STEP) return left.value
        val span = (right.timeUs - left.timeUs).coerceAtLeast(1)
        val raw = (timeUs - left.timeUs).toDouble() / span
        val t = when (left.interpolation) {
            Interpolation.LINEAR -> raw
            Interpolation.EASE_IN -> raw * raw
            Interpolation.EASE_OUT -> 1.0 - (1.0 - raw).pow(2)
            Interpolation.EASE_IN_OUT -> if (raw < .5) 2 * raw * raw else 1 - (-2 * raw + 2).pow(2) / 2
            Interpolation.STEP -> 0.0
        }
        return left.value + (right.value - left.value) * t
    }

    private fun updateTrack(document: TimelineDocument, trackId: String, transform: (Track) -> Track): TimelineDocument {
        require(document.tracks.any { it.id == trackId }) { "Track not found" }
        return document.copy(tracks = document.tracks.map { if (it.id == trackId) transform(it) else it })
    }
}
