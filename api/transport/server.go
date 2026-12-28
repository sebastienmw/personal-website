package transport

import (
	"context"

	"github.com/sebastienmw/personal-website/api/apigen"
	"github.com/sebastienmw/personal-website/api/photos"
)

type photoStore interface {
	List(context.Context) []photos.Photo
	Ready() bool
}

type converter interface {
	Photo(source photos.Photo) apigen.Photo
	Photos(source []photos.Photo) []apigen.Photo
}

type Server struct {
	converter  converter
	photoStore photoStore
}

func NewServer(converter converter, photoStore photoStore) Server {
	return Server{converter: converter, photoStore: photoStore}
}

func (s Server) Ready() bool {
	return s.photoStore.Ready()
}

func (s Server) GetPhotos(ctx context.Context, _ apigen.GetPhotosRequestObject) (apigen.GetPhotosResponseObject, error) {
	return apigen.GetPhotos200JSONResponse{
		Photos: s.converter.Photos(s.photoStore.List(ctx)),
	}, nil
}
