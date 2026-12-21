package transport

import (
	"context"

	"github.com/sebastienmw/personal-website/api/apigen"
	"github.com/sebastienmw/personal-website/api/photos"
	"github.com/sebastienmw/personal-website/api/profile"
	"github.com/sebastienmw/personal-website/api/toolkit"
)

type photoStore interface {
	List(context.Context) []photos.Photo
}

type Server struct {
	photoStore photoStore
}

func (s Server) GetPhotos(ctx context.Context, request apigen.GetPhotosRequestObject) (apigen.GetPhotosResponseObject, error) {
	return apigen.GetPhotos200JSONResponse{
		Photos: toolkit.Map(
			s.photoStore.List(ctx),
			func(p photos.Photo) apigen.Photo {
				return apigen.Photo{
					Name: p.Name,
					// todo others
				}
			},
		),
	}, nil
}

func (Server) GetProfile(ctx context.Context, _ apigen.GetProfileRequestObject) (apigen.GetProfileResponseObject, error) {
	p := profile.GetProfile()
	return apigen.GetProfile200JSONResponse{Name: p.Name}, nil
}
