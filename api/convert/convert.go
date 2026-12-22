package convert

import (
	"github.com/sebastienmw/personal-website/api/apigen"
	"github.com/sebastienmw/personal-website/api/photos"
)

//go:generate go tool goverter gen ./

// goverter:converter
// goverter:useEmptyOnNil
type DomainToApi interface {
	Photo(source photos.Photo) apigen.Photo
	Photos(source []photos.Photo) []apigen.Photo
}
