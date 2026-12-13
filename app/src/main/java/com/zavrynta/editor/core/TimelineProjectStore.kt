package com.zavrynta.editor.core

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject

/** Small versioned local project store. Project data never leaves the device. */
class TimelineProjectStore(context: Context) {
    private val preferences = context.getSharedPreferences("zavrynta_projects", Context.MODE_PRIVATE)

    fun save(document: TimelineDocument, projectId: String = "current") {
        val root = JSONObject()
            .put("version", document.version)
            .put("frameRate", document.frameRate)
            .put("width", document.width)
            .put("height", document.height)
        val tracks = JSONArray()
        document.tracks.forEach { track ->
            val trackJson = JSONObject()
                .put("id", track.id)
                .put("name", track.name)
                .put("kind", track.kind.name)
                .put("muted", track.muted)
                .put("solo", track.solo)
                .put("hidden", track.hidden)
                .put("locked", track.locked)
            val clips = JSONArray()
            track.clips.forEach { clip ->
                val clipJson = JSONObject()
                    .put("id", clip.id)
                    .put("sourceUri", clip.sourceUri)
                    .put("sourceInUs", clip.sourceInUs)
                    .put("sourceOutUs", clip.sourceOutUs)
                    .put("timelineStartUs", clip.timelineStartUs)
                    .put("playbackRate", clip.playbackRate)
                    .put("volume", clip.volume)
                    .put("opacity", clip.opacity)
                    .put("positionX", clip.positionX)
                    .put("positionY", clip.positionY)
                    .put("scaleX", clip.scaleX)
                    .put("scaleY", clip.scaleY)
                    .put("rotationDegrees", clip.rotationDegrees)
                clips.put(clipJson)
            }
            trackJson.put("clips", clips)
            tracks.put(trackJson)
        }
        root.put("tracks", tracks)
        preferences.edit().putString(projectId, root.toString()).apply()
    }

    fun load(projectId: String = "current"): TimelineDocument? {
        val raw = preferences.getString(projectId, null) ?: return null
        return runCatching {
            val root = JSONObject(raw)
            val tracksJson = root.optJSONArray("tracks") ?: JSONArray()
            val tracks = (0 until tracksJson.length()).map { index ->
                val item = tracksJson.getJSONObject(index)
                val clipsJson = item.optJSONArray("clips") ?: JSONArray()
                val clips = (0 until clipsJson.length()).map { clipIndex ->
                    val c = clipsJson.getJSONObject(clipIndex)
                    Clip(
                        id = c.getString("id"),
                        sourceUri = c.getString("sourceUri"),
                        sourceInUs = c.getLong("sourceInUs"),
                        sourceOutUs = c.getLong("sourceOutUs"),
                        timelineStartUs = c.optLong("timelineStartUs", 0),
                        playbackRate = c.optDouble("playbackRate", 1.0),
                        volume = c.optDouble("volume", 1.0),
                        opacity = c.optDouble("opacity", 1.0),
                        positionX = c.optDouble("positionX", 0.0),
                        positionY = c.optDouble("positionY", 0.0),
                        scaleX = c.optDouble("scaleX", 1.0),
                        scaleY = c.optDouble("scaleY", 1.0),
                        rotationDegrees = c.optDouble("rotationDegrees", 0.0)
                    )
                }
                Track(
                    id = item.getString("id"),
                    name = item.getString("name"),
                    kind = TrackKind.valueOf(item.getString("kind")),
                    muted = item.optBoolean("muted"),
                    solo = item.optBoolean("solo"),
                    hidden = item.optBoolean("hidden"),
                    locked = item.optBoolean("locked"),
                    clips = clips
                )
            }
            TimelineDocument(
                version = root.optInt("version", 1),
                frameRate = root.optInt("frameRate", 30),
                width = root.optInt("width", 1920),
                height = root.optInt("height", 1080),
                tracks = tracks
            )
        }.getOrNull()
    }

    fun delete(projectId: String = "current") {
        preferences.edit().remove(projectId).apply()
    }
}
