package photos

type Photo struct {
	Name         string `json:"name"`
	Height       int    `json:"height"`
	Width        int    `json:"width"`
	FullsizeUrl  string `json:"fullsizeUrl"`
	ThumbnailUrl string `json:"thumbnailUrl"`
}
