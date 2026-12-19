package transport

import (
	"context"

	"github.com/sebastienmw/personal-website/api/apigen"
	"github.com/sebastienmw/personal-website/api/profile"
)

type Server struct{}

func (Server) GetProfile(ctx context.Context, _ apigen.GetProfileRequestObject) (apigen.GetProfileResponseObject, error) {
	p := profile.GetProfile()
	return apigen.GetProfile200JSONResponse{Name: p.Name}, nil
}
