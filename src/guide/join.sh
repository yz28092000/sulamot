E="-c:v libx264 -preset slow -crf 24 -maxrate 1600k -bufsize 3200k -level 4.0 -x264-params stitchable=1:ref=5 -pix_fmt yuv420p -color_range tv -colorspace bt709 -color_trc bt709 -color_primaries bt709 -r 30 -video_track_timescale 15360 -an"
ffmpeg -v error -y -i new.mp4 -vf "scale=in_color_matrix=bt601:in_range=tv:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,setparams=range=tv:color_primaries=bt709:color_trc=bt709:colorspace=bt709,setsar=0" $E -chroma_sample_location unspecified jB0.mp4
ffmpeg -v error -y -i jB0.mp4 -c copy -bsf:v h264_metadata=chroma_sample_loc_type=-1 jB.mp4
ffmpeg -v error -y -f concat -i jl.txt -c copy jv.mp4
ffmpeg -v error -y -i jv.mp4 -i m2.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 160k -t 158 -movflags +faststart guide.tmp.mp4
