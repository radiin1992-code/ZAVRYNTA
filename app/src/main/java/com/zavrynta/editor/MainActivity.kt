package com.zavrynta.editor

import android.content.ContentValues
import android.net.Uri
import android.os.Bundle
import android.os.Handler
import android.provider.MediaStore
import android.view.Gravity
import android.view.ViewGroup
import android.widget.Button
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.media3.common.MediaItem
import androidx.media3.common.util.UnstableApi
import androidx.media3.exoplayer.ExoPlayer
import androidx.media3.transformer.EditedMediaItem
import androidx.media3.transformer.ExportException
import androidx.media3.transformer.ExportResult
import androidx.media3.transformer.ProgressHolder
import androidx.media3.transformer.Transformer
import androidx.media3.ui.PlayerView
import java.io.File
import java.io.FileInputStream
import android.media.MediaMetadataRetriever
import com.zavrynta.editor.core.Clip
import com.zavrynta.editor.core.TimelineDocument
import com.zavrynta.editor.core.TimelineEngine
import com.zavrynta.editor.core.TimelineProjectStore
import com.zavrynta.editor.core.Track
import com.zavrynta.editor.core.TrackKind

@UnstableApi
class MainActivity : AppCompatActivity() {
    private var selectedVideo: Uri? = null
    private var player: ExoPlayer? = null
    private var transformer: Transformer? = null
    private lateinit var playerView: PlayerView
    private lateinit var status: TextView
    private lateinit var exportButton: Button
    private val progressHolder = ProgressHolder()
    private var progressPolling = false
    private lateinit var projectStore: TimelineProjectStore
    private var timeline = TimelineDocument()
    private var videoTrackId: String? = null
    private var selectedClipId: String? = null
    private lateinit var timelineStatus: TextView
    private lateinit var trimStartButton: Button
    private lateinit var trimEndButton: Button
    private lateinit var splitButton: Button
    private lateinit var nextSegmentButton: Button

    private val pickVideo = registerForActivityResult(ActivityResultContracts.OpenDocument()) { uri ->
        if (uri != null) {
            selectedVideo = uri
            try {
                contentResolver.takePersistableUriPermission(uri, android.content.Intent.FLAG_GRANT_READ_URI_PERMISSION)
            } catch (_: Exception) { }
            addVideoToTimeline(uri)
            preview(uri)
            status.text = "Video loaded • Added to timeline"
            exportButton.isEnabled = true
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        projectStore = TimelineProjectStore(this)
        timeline = projectStore.load() ?: TimelineDocument()
        videoTrackId = timeline.tracks.firstOrNull { it.kind == TrackKind.VIDEO }?.id
        selectedClipId = timeline.tracks.firstOrNull { it.id == videoTrackId }?.clips?.firstOrNull()?.id
        window.statusBarColor = android.graphics.Color.rgb(11, 11, 18)
        window.navigationBarColor = android.graphics.Color.rgb(11, 11, 18)
        buildInterface()
        selectedClip()?.let { clip ->
            selectedVideo = Uri.parse(clip.sourceUri)
            preview(selectedVideo!!)
            refreshTimeline()
        }
    }

    private fun buildInterface() {
        val root = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(20), dp(24), dp(20), dp(18))
            setBackgroundColor(android.graphics.Color.rgb(11, 11, 18))
        }
        val brand = TextView(this).apply {
            text = "ZAVRYNTA"
            textSize = 25f
            letterSpacing = .18f
            setTextColor(android.graphics.Color.WHITE)
            gravity = Gravity.CENTER_VERTICAL
        }
        val subtitle = TextView(this).apply {
            text = "CREATIVE VIDEO STUDIO  •  EARLY ACCESS"
            textSize = 10f
            letterSpacing = .12f
            setTextColor(0xFF9B7BFF.toInt())
            setPadding(0, dp(5), 0, dp(18))
        }
        playerView = PlayerView(this).apply {
            useController = true
            setBackgroundColor(android.graphics.Color.BLACK)
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(230))
        }
        status = TextView(this).apply {
            text = "Choose a video to start editing."
            textSize = 13f
            setTextColor(0xFFB8B5C5.toInt())
            setPadding(0, dp(16), 0, dp(14))
        }
        timelineStatus = TextView(this).apply {
            textSize = 12f
            setTextColor(android.graphics.Color.WHITE)
            setPadding(0, dp(12), 0, dp(8))
        }
        val trimRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        trimStartButton = makeButton("Trim start −1s", false).apply { setOnClickListener { trimSelected(true) } }
        trimEndButton = makeButton("Trim end −1s", false).apply { setOnClickListener { trimSelected(false) } }
        trimRow.addView(trimStartButton, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        trimRow.addView(trimEndButton, LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f))
        splitButton = makeButton("Split at playhead", false).apply { setOnClickListener { splitSelected() } }
        nextSegmentButton = makeButton("Select next segment", false).apply { setOnClickListener { selectNextSegment() } }
        val importButton = makeButton("＋  Import video", true).apply {
            setOnClickListener { pickVideo.launch(arrayOf("video/*")) }
        }
        exportButton = makeButton("Export MP4", false).apply {
            isEnabled = false
            setOnClickListener { exportVideo() }
        }
        val note = TextView(this).apply {
            text = "Native foundation: video import, playback preview and MP4 export. More editing tools are being added in tested stages."
            textSize = 11f
            setTextColor(0xFF777486.toInt())
            setPadding(2, dp(18), 2, 0)
        }
        root.addView(brand)
        root.addView(subtitle)
        root.addView(playerView)
        root.addView(status)
        root.addView(importButton, matchWrap())
        root.addView(timelineStatus)
        root.addView(trimRow, matchWrap())
        root.addView(splitButton, matchWrap())
        root.addView(nextSegmentButton, matchWrap())
        root.addView(exportButton, matchWrap())
        root.addView(note)
        val scroll = ScrollView(this).apply {
            isFillViewport = true
            addView(root)
        }
        setContentView(scroll)
        refreshTimeline()
    }

    private fun makeButton(label: String, primary: Boolean) = Button(this).apply {
        text = label
        isAllCaps = false
        textSize = 14f
        setTextColor(android.graphics.Color.WHITE)
        backgroundTintList = android.content.res.ColorStateList.valueOf(
            if (primary) 0xFF7956E8.toInt() else 0xFF242331.toInt()
        )
        setPadding(dp(12), dp(8), dp(12), dp(8))
    }

    private fun matchWrap() = LinearLayout.LayoutParams(
        ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT
    ).apply { bottomMargin = dp(8) }

    private fun addVideoToTimeline(uri: Uri) {
        val durationUs = try {
            val retriever = MediaMetadataRetriever()
            try {
                retriever.setDataSource(this, uri)
                (retriever.extractMetadata(MediaMetadataRetriever.METADATA_KEY_DURATION)?.toLongOrNull() ?: 0L) * 1000L
            } finally { retriever.release() }
        } catch (_: Exception) { 0L }
        if (durationUs <= 0L) { status.text = "Could not read video duration."; return }
        var track = videoTrackId?.let { id -> timeline.tracks.firstOrNull { it.id == id } }
        if (track == null) {
            track = Track(name = "Video 1", kind = TrackKind.VIDEO)
            timeline = TimelineEngine.addTrack(timeline, track)
            videoTrackId = track.id
        }
        val clip = Clip(sourceUri = uri.toString(), sourceOutUs = durationUs)
        timeline = TimelineEngine.addClip(timeline, track.id, clip)
        selectedClipId = clip.id
        projectStore.save(timeline)
        status.text = "Added to timeline • " + (durationUs / 1000000L) + " seconds"
    }

    private fun selectedClip(): Clip? {
        val track = timeline.tracks.firstOrNull { it.id == videoTrackId } ?: return null
        return track.clips.firstOrNull { it.id == selectedClipId }
    }
    private fun refreshTimeline() {
        val clips = timeline.tracks.firstOrNull { it.id == videoTrackId }?.clips.orEmpty()
        val clip = selectedClip()
        timelineStatus.text = "TIMELINE • " + clips.size + " clip(s)" + if (clip == null) "" else "\nSelected duration: " + String.format(java.util.Locale.US, "%.2fs", clip.durationUs / 1000000.0)
        val enabled = clip != null
        trimStartButton.isEnabled = enabled
        trimEndButton.isEnabled = enabled
        splitButton.isEnabled = enabled
        nextSegmentButton.isEnabled = clips.size > 1
        exportButton.isEnabled = enabled
    }

    private fun selectNextSegment() {
        val clips = selectedTrack()?.clips.orEmpty()
        if (clips.isEmpty()) return
        val currentIndex = clips.indexOfFirst { it.id == selectedClipId }
        val next = clips[(currentIndex + 1).mod(clips.size)]
        selectedClipId = next.id
        selectedVideo = Uri.parse(next.sourceUri)
        preview(selectedVideo!!)
        status.text = "Selected segment • Export will render this segment only."
        refreshTimeline()
    }
    private fun trimSelected(start: Boolean) {
        val trackId = videoTrackId ?: return
        val clip = selectedClip() ?: return
        val newIn = if (start) clip.sourceInUs + 1000000L else clip.sourceInUs
        val newOut = if (start) clip.sourceOutUs else clip.sourceOutUs - 1000000L
        if (newOut - newIn < 500000L) { status.text = "Keep at least 0.5 seconds in a clip."; return }
        runCatching {
            timeline = TimelineEngine.trimClip(timeline, trackId, clip.id, newIn, newOut)
            projectStore.save(timeline)
            preview(Uri.parse(clip.sourceUri))
            status.text = if (start) "Trimmed one second from the beginning." else "Trimmed one second from the end."
            refreshTimeline()
        }.onFailure { status.text = it.message ?: "Trim failed." }
    }

    private fun splitSelected() {
        val trackId = videoTrackId ?: return
        val clip = selectedClip() ?: return
        val splitAt = clip.timelineStartUs + (player?.currentPosition ?: 0L) * 1000L
        runCatching {
            timeline = TimelineEngine.splitClip(timeline, trackId, clip.id, splitAt)
            projectStore.save(timeline)
            status.text = "Split saved. Current export is for the selected segment only."
            refreshTimeline()
        }.onFailure { status.text = it.message ?: "Move the playhead inside the clip before splitting." }
    }
    private fun preview(uri: Uri) {
        player?.release()
        val clip = selectedClip()
        val item = MediaItem.Builder().setUri(uri).apply {
            if (clip != null) setClippingConfiguration(
                MediaItem.ClippingConfiguration.Builder()
                    .setStartPositionMs(clip.sourceInUs / 1000L)
                    .setEndPositionMs(clip.sourceOutUs / 1000L)
                    .build()
            )
        }.build()
        player = ExoPlayer.Builder(this).build().also { exo ->
            playerView.player = exo
            exo.setMediaItem(item)
            exo.prepare()
            exo.playWhenReady = false
        }
    }

    private fun exportVideo() {
        val source = selectedVideo ?: return
        val clip = selectedClip() ?: return
        exportButton.isEnabled = false
        status.text = "Preparing MP4 export…"
        val output = File(cacheDir, "zavrynta-export-" + System.currentTimeMillis() + ".mp4")
        val clippedItem = MediaItem.Builder().setUri(source)
            .setClippingConfiguration(
                MediaItem.ClippingConfiguration.Builder()
                    .setStartPositionMs(clip.sourceInUs / 1000L)
                    .setEndPositionMs(clip.sourceOutUs / 1000L)
                    .build()
            ).build()
        val edited = EditedMediaItem.Builder(clippedItem).build()
        transformer = Transformer.Builder(this)
            .addListener(object : Transformer.Listener {
                override fun onCompleted(composition: androidx.media3.transformer.Composition, exportResult: ExportResult) {
                    progressPolling = false
                    publishExport(output)
                }
                override fun onError(
                    composition: androidx.media3.transformer.Composition,
                    exportResult: ExportResult,
                    exportException: ExportException
                ) {
                    progressPolling = false
                    exportButton.isEnabled = true
                    status.text = "Export failed: " + exportException.errorCodeName
                }
            }).build()
        try {
            transformer?.start(edited, output.absolutePath)
            pollProgress()
        } catch (error: Exception) {
            exportButton.isEnabled = true
            status.text = "Could not start export: " + (error.message ?: "unknown error")
        }
    }

    private fun pollProgress() {
        if (progressPolling) return
        progressPolling = true
        val handler = Handler(mainLooper)
        val tick = object : Runnable {
            override fun run() {
                if (!progressPolling) return
                val result = transformer?.getProgress(progressHolder) ?: Transformer.PROGRESS_STATE_NOT_STARTED
                if (result == Transformer.PROGRESS_STATE_AVAILABLE) {
                    status.text = "Rendering… " + progressHolder.progress + "%"
                }
                handler.postDelayed(this, 350)
            }
        }
        handler.post(tick)
    }

    private fun publishExport(file: File) {
        try {
            val values = ContentValues().apply {
                put(MediaStore.Video.Media.DISPLAY_NAME, "ZAVRYNTA_" + System.currentTimeMillis() + ".mp4")
                put(MediaStore.Video.Media.MIME_TYPE, "video/mp4")
                put(MediaStore.Video.Media.RELATIVE_PATH, "Movies/ZAVRYNTA")
                put(MediaStore.Video.Media.IS_PENDING, 1)
            }
            val uri = contentResolver.insert(MediaStore.Video.Media.EXTERNAL_CONTENT_URI, values)
                ?: throw IllegalStateException("Could not create output file")
            contentResolver.openOutputStream(uri)?.use { out ->
                FileInputStream(file).use { it.copyTo(out) }
            } ?: throw IllegalStateException("Could not write output file")
            values.clear()
            values.put(MediaStore.Video.Media.IS_PENDING, 0)
            contentResolver.update(uri, values, null, null)
            file.delete()
            status.text = "Export complete • Saved to Movies/ZAVRYNTA"
            Toast.makeText(this, "Video saved to Movies/ZAVRYNTA", Toast.LENGTH_LONG).show()
        } catch (error: Exception) {
            status.text = "Export finished, but saving failed: " + error.message
        } finally {
            exportButton.isEnabled = true
        }
    }

    private fun dp(value: Int) = (value * resources.displayMetrics.density).toInt()

    override fun onStop() {
        super.onStop()
        player?.pause()
    }

    override fun onDestroy() {
        progressPolling = false
        player?.release()
        player = null
        transformer?.cancel()
        super.onDestroy()
    }
}
