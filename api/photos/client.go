package photos

import (
	"context"
	"encoding/json"
	"fmt"
	"log/slog"
	"net/http"
	"sync"
	"time"
)

type Client struct {
	url    string
	http   *http.Client
	cached []Photo
	mu     sync.Mutex
	ready  chan struct{}
}

func NewClient(appCtx context.Context, url string) *Client {
	c := &Client{
		url:   url,
		http:  &http.Client{Timeout: 10 * time.Second},
		ready: make(chan struct{}),
	}
	go c.fetchLoop(appCtx)
	return c
}

func (c *Client) Ready() bool {
	select {
	case <-c.ready:
		return true
	default:
		return false
	}
}

func (c *Client) List(ctx context.Context) []Photo {
	select {
	case <-ctx.Done():
		return nil
	case <-c.ready:
	}

	c.mu.Lock()
	defer c.mu.Unlock()
	return c.cached
}

func (c *Client) fetchLoop(appCtx context.Context) {
	t := time.NewTicker(time.Minute)

	ready := false
	for {
		if err := c.fetch(appCtx); err != nil {
			slog.ErrorContext(appCtx, "refreshing photo list", "err", err)
		} else if !ready {
			ready = true
			close(c.ready)
		}
		select {
		case <-appCtx.Done():
			return
		case <-t.C:
		}
	}
}

func (c *Client) fetch(ctx context.Context) error {
	req, err := http.NewRequestWithContext(ctx, http.MethodGet, c.url, nil)
	if err != nil {
		return err
	}

	resp, err := c.http.Do(req)
	if err != nil {
		return err
	}
	defer resp.Body.Close()

	if resp.StatusCode != http.StatusOK {
		return fmt.Errorf("fetching %s: %s", c.url, resp.Status)
	}

	var photos []Photo
	if err := json.NewDecoder(resp.Body).Decode(&photos); err != nil {
		return fmt.Errorf("decoding %s: %w", c.url, err)
	}

	c.mu.Lock()
	c.cached = photos
	c.mu.Unlock()
	return nil
}
