package transport

import (
	"context"

	"github.com/sebastienmw/personal-website/api/apigen"
	"github.com/sebastienmw/personal-website/api/convert/generated"
	"github.com/sebastienmw/personal-website/api/photos"
	"github.com/sebastienmw/personal-website/api/profile"
)

type photoStore interface {
	List(context.Context) []photos.Photo
}

type Server struct {
	converter  *generated.DomainToApiImpl
	photoStore photoStore
}

func (s Server) GetPhotos(ctx context.Context, request apigen.GetPhotosRequestObject) (apigen.GetPhotosResponseObject, error) {
	return apigen.GetPhotos200JSONResponse{
		Photos: s.converter.Photos(s.photoStore.List(ctx)),
	}, nil
}

func (Server) GetProfile(ctx context.Context, _ apigen.GetProfileRequestObject) (apigen.GetProfileResponseObject, error) {
	p := profile.GetProfile()
	return apigen.GetProfile200JSONResponse{Name: p.Name}, nil
}
